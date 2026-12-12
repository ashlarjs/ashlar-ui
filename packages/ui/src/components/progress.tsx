import { Progress as KProgress } from "@kobalte/core/progress";
import type { JSX } from "@solidjs/web";
import { Show, omit, onSettled } from "solid-js";
import { cva, type VariantProps } from "class-variance-authority";
import { cn, type KobalteAttrs } from "../lib/utils";
import { reducedMotion } from "../lib/motion";

const trackVariants = cva("relative w-full overflow-hidden rounded-full bg-foreground/8", {
  variants: { size: { sm: "h-1", default: "h-1.5", lg: "h-2" } },
  defaultVariants: { size: "default" },
});

const indicatorVariants = cva(
  "h-full rounded-full transition-[width] duration-calm ease-ash motion-reduce:transition-none",
  {
    variants: {
      tone: { default: "bg-primary", success: "bg-success", warning: "bg-warning", destructive: "bg-destructive" },
    },
    defaultVariants: { tone: "default" },
  },
);

export type ProgressProps = KobalteAttrs<Omit<JSX.HTMLAttributes<HTMLDivElement>, "children" | "role" | "tabindex" | "aria-valuenow" | "aria-valuemin" | "aria-valuemax" | "aria-valuetext" | "aria-labelledby">> &
  VariantProps<typeof trackVariants> &
  VariantProps<typeof indicatorVariants> & {
    /** The current value; `null` makes the bar indeterminate. */
    value?: number | null;
    min?: number;
    max?: number;
    /** Text screen readers announce for the value. Default is the percentage. */
    getValueLabel?: (params: { value: number; min: number; max: number }) => string;
    /** Label and value row above the track (`ProgressLabel`, `ProgressValue`). */
    children?: JSX.Element;
  };

/** The indeterminate bar slides across the track; under reduced motion it pulses in place. */
/** Returns the sweeping fill's ref. Call it while rendering: a ref callback cannot create effects. */
function indeterminate() {
  let el: HTMLElement | undefined;
  onSettled(() => {
    if (!el) return;
    const reduced = reducedMotion();
    const a = el.animate(
      reduced ? [{ opacity: 0.4 }, { opacity: 1 }, { opacity: 0.4 }] : [{ transform: "translateX(-100%)" }, { transform: "translateX(250%)" }],
      { duration: reduced ? 1600 : 1400, easing: reduced ? "ease-in-out" : "cubic-bezier(0.65,0,0.35,1)", iterations: Infinity },
    );
    return () => a.cancel();
  });
  return (node: HTMLElement) => {
    el = node;
  };
}

/** A determinate bar, or an indeterminate one when `value` is `null`. */
export function Progress(props: ProgressProps) {
  const rest = omit(props, "class", "size", "tone", "value", "min", "max", "children");
  const isIndeterminate = () => props.value === null;
  return (
    <KProgress
      data-slot="progress"
      data-size={props.size ?? "default"}
      value={props.value ?? 0}
      minValue={props.min ?? 0}
      maxValue={props.max ?? 100}
      indeterminate={isIndeterminate()}
      class={cn("flex w-full flex-col gap-1.5", props.class)}
      {...rest}
    >
      <Show when={props.children}>
        <div class="flex items-center justify-between gap-3">{props.children}</div>
      </Show>
      <KProgress.Track data-slot="progress-track" class={trackVariants({ size: props.size })}>
        <Show
          when={isIndeterminate()}
          fallback={<KProgress.Fill data-slot="progress-indicator" class={cn(indicatorVariants({ tone: props.tone }), "w-(--kb-progress-fill-width)")} />}
        >
          <KProgress.Fill
            ref={indeterminate()}
            data-slot="progress-indicator"
            class={cn(indicatorVariants({ tone: props.tone }), "w-2/5 motion-reduce:w-full")}
          />
        </Show>
      </KProgress.Track>
    </KProgress>
  );
}

export function ProgressLabel(props: KobalteAttrs<JSX.HTMLAttributes<HTMLSpanElement>>) {
  const rest = omit(props, "class");
  return <KProgress.Label data-slot="progress-label" class={cn("text-ui font-medium", props.class)} {...rest} />;
}

/** The value as text, from `getValueLabel` or the percentage. */
export function ProgressValue(props: KobalteAttrs<JSX.HTMLAttributes<HTMLDivElement>>) {
  const rest = omit(props, "class");
  return <KProgress.ValueLabel data-slot="progress-value" class={cn("text-ui-sm text-muted-foreground tabular-nums", props.class)} {...rest} />;
}
