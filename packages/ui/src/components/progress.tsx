import { Progress as KProgress } from "@kobalte/core/progress";
import type { JSX } from "@solidjs/web";
import { Show, children, createContext, createEffect, omit, onSettled, untrack, useContext } from "solid-js";
import { animate } from "motion";
import { cva, type VariantProps } from "class-variance-authority";
import { cn, type KobalteAttrs } from "../lib/utils";
import { DURATION, EASE_IN_OUT, EASE_OUT, reducedMotion } from "../lib/motion";

/*
 * A split bar: the filled part and the part left to go are two rounded segments with a small
 * gap between them. One spring moves the split and counts the visible value, so the number and
 * the bar always agree. `value={null}` sweeps a soft band along the track instead.
 *
 *   <Progress value={40}>
 *     <ProgressLabel>Uploading</ProgressLabel>
 *     <ProgressValue />
 *   </Progress>
 */

const trackVariants = cva("relative flex w-full", {
  variants: { size: { sm: "h-1.5", default: "h-2", lg: "h-3" } },
  defaultVariants: { size: "default" },
});

const fillVariants = cva("relative h-full shrink-0 overflow-hidden rounded-full", {
  variants: {
    tone: { default: "bg-primary", success: "bg-success", warning: "bg-warning", destructive: "bg-destructive" },
  },
  defaultVariants: { tone: "default" },
});

/** The part still to go: a quiet segment of the same height. */
const rest = "h-full min-w-0 flex-1 rounded-full bg-foreground/8 dark:bg-foreground/10";

/** Spring for the split: settles without overshoot, so the bar never claims more than it has. */
const SPRING = { type: "spring", stiffness: 170, damping: 30, mass: 1 } as const;

type ProgressContextValue = {
  /** The value's text when the bar first renders. */
  initial: () => string;
  /** Registers a `ProgressValue` to recount on every frame of the spring. */
  track: (el: HTMLElement) => void;
};

const ProgressContext = createContext<ProgressContextValue | null>(null);

export type ProgressProps = KobalteAttrs<Omit<JSX.HTMLAttributes<HTMLDivElement>, "children" | "role" | "tabindex" | "aria-valuenow" | "aria-valuemin" | "aria-valuemax" | "aria-valuetext" | "aria-labelledby">> &
  VariantProps<typeof trackVariants> &
  VariantProps<typeof fillVariants> & {
    /** The current value; `null` makes the bar indeterminate. */
    value?: number | null;
    min?: number;
    max?: number;
    /** Text for the value, read by screen readers and shown by `ProgressValue`. Default is the percentage. */
    getValueLabel?: (params: { value: number; min: number; max: number }) => string;
    /** Label and value row above the track (`ProgressLabel`, `ProgressValue`). */
    children?: JSX.Element;
  };

/** Returns the sweeping band's ref. Call it while rendering: a ref callback cannot create effects. */
function sweep() {
  let el: HTMLElement | undefined;
  onSettled(() => {
    if (!el) return;
    const reduced = reducedMotion();
    const a = el.animate(
      reduced
        ? [{ opacity: 0.35 }, { opacity: 0.8 }, { opacity: 0.35 }]
        : [{ transform: "translateX(-100%)" }, { transform: "translateX(250%)" }],
      { duration: reduced ? 1800 : 1600, easing: reduced ? "ease-in-out" : `cubic-bezier(${EASE_IN_OUT.join(",")})`, iterations: Infinity },
    );
    return () => a.cancel();
  });
  return (node: HTMLElement) => {
    el = node;
  };
}

/** A determinate bar, or an indeterminate one when `value` is `null`. */
export function Progress(props: ProgressProps) {
  const others = omit(props, "class", "size", "tone", "value", "min", "max", "children", "getValueLabel");
  const min = () => props.min ?? 0;
  const max = () => props.max ?? 100;
  const isIndeterminate = () => props.value === null;
  const clamp = (v: number) => Math.min(max(), Math.max(min(), v));
  const target = () => clamp(props.value ?? min());
  const label = (value: number) =>
    props.getValueLabel?.({ value, min: min(), max: max() }) ??
    `${Math.round(((value - min()) / (max() - min() || 1)) * 100)}%`;

  // The spring runs outside the reactive graph: each frame writes the split and the visible value
  // straight to the DOM. The first render already carries the value, so the server HTML is final.
  const start = untrack(target);
  const fractionOf = (v: number) => (clamp(v) - min()) / (max() - min() || 1);
  let trackEl: HTMLDivElement | undefined;
  let sheen: HTMLSpanElement | undefined;
  const values = new Set<HTMLElement>();
  let shown = start;
  const paint = (v: number) => {
    shown = v;
    trackEl?.style.setProperty("--progress", String(fractionOf(v)));
    const text = label(Math.round(v));
    for (const el of values) if (el.textContent !== text) el.textContent = text;
  };

  let last = start;
  createEffect(target, (value) => {
    if (value === last) return;
    const finishing = value >= max() && last < max();
    last = value;
    if (reducedMotion()) return void paint(value);
    const controls = animate(shown, value, { ...SPRING, restDelta: 0.01, onUpdate: paint });
    // Reaching the end draws one light pass across the bar.
    const pass = finishing && sheen ? animate(sheen, { x: ["-100%", "100%"], opacity: [0, 1, 0] }, { duration: DURATION.slow * 2, ease: EASE_OUT, delay: 0.18 }) : undefined;
    return () => {
      controls.stop();
      pass?.stop();
    };
  });

  const ctx: ProgressContextValue = {
    initial: () => label(start),
    track: (el) => {
      values.add(el);
    },
  };

  return (
    <ProgressContext value={ctx}>
      <KProgress
        data-slot="progress"
        data-size={props.size ?? "default"}
        data-complete={!isIndeterminate() && target() >= max() ? "" : undefined}
        value={props.value ?? 0}
        minValue={min()}
        maxValue={max()}
        indeterminate={isIndeterminate()}
        getValueLabel={props.getValueLabel}
        class={cn("flex w-full flex-col gap-2", props.class)}
        {...others}
      >
        <Header>{props.children}</Header>
        <KProgress.Track
          data-slot="progress-track"
          ref={trackEl}
          class={trackVariants({ size: props.size })}
          style={{ "--progress": String(fractionOf(start)) }}
        >
          <Show
            when={isIndeterminate()}
            fallback={
              <>
                <span
                  data-slot="progress-indicator"
                  class={fillVariants({ tone: props.tone })}
                  style={{ width: "calc(var(--progress) * 100%)" }}
                >
                  <span
                    ref={sheen}
                    aria-hidden="true"
                    class="absolute inset-0 bg-linear-to-r from-transparent via-white/45 to-transparent opacity-0 rtl:-scale-x-100 dark:via-black/30"
                  />
                </span>
                {/* The gap closes as either segment shrinks to nothing, so 0% and 100% are one piece. */}
                <span
                  aria-hidden="true"
                  class={rest}
                  style={{ "margin-inline-start": "min(3px, calc(var(--progress) * 100%), calc((1 - var(--progress)) * 100%))" }}
                />
              </>
            }
          >
            <span class={cn(rest, "relative overflow-hidden")}>
              <span
                ref={sweep()}
                data-slot="progress-indicator"
                class={cn(
                  fillVariants({ tone: props.tone }),
                  "absolute inset-y-0 w-2/5 [mask-image:linear-gradient(90deg,transparent,#000_35%,#000_65%,transparent)] rtl:-scale-x-100 motion-reduce:w-full motion-reduce:mask-none",
                )}
              />
            </span>
          </Show>
        </KProgress.Track>
      </KProgress>
    </ProgressContext>
  );
}

/**
 * The label and value row. Resolves its children once, inside KProgress so the label finds
 * Kobalte's context: reading them in both `when` and the body would build the row twice.
 */
function Header(props: { children?: JSX.Element }) {
  const row = children(() => props.children);
  return (
    <Show when={row()}>
      <div data-slot="progress-header" class="flex items-baseline gap-3">
        {row()}
      </div>
    </Show>
  );
}

export function ProgressLabel(props: KobalteAttrs<JSX.HTMLAttributes<HTMLSpanElement>>) {
  const rest = omit(props, "class");
  return <KProgress.Label data-slot="progress-label" class={cn("min-w-0 truncate text-ui font-medium", props.class)} {...rest} />;
}

/**
 * The value as text, from `getValueLabel` or the percentage. It counts along with the bar;
 * screen readers get the settled value from the progressbar itself.
 */
export function ProgressValue(props: JSX.HTMLAttributes<HTMLSpanElement>) {
  const ctx = useContext(ProgressContext);
  const rest = omit(props, "class", "children");
  return (
    <span
      ref={(el) => {
        if (!props.children) ctx?.track(el);
      }}
      data-slot="progress-value"
      aria-hidden="true"
      class={cn("ms-auto shrink-0 text-ui-sm text-muted-foreground tabular-nums", props.class)}
      {...rest}
    >
      {props.children ?? ctx?.initial() ?? ""}
    </span>
  );
}
