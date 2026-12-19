import type { JSX } from "@solidjs/web";
import { For, Show, createEffect, createMemo, createSignal, omit, untrack } from "solid-js";
import { cn } from "../lib/utils";
import { useFormatLocale, useLabels } from "./locale-provider";

/*
 * A checklist with a progress bar, for onboarding ("Getting started") and setup steps.
 *
 *   <ProgressTracker steps={[{ id: "profile", label: "Fill in your profile", done: true }, …]} />
 *
 * Under reduced motion the bar and checks change without sliding or drawing.
 */

export type ProgressStep = {
  id: string;
  label: string;
  done?: boolean;
  /** A small icon on the right, e.g. the app the step belongs to. */
  icon?: JSX.Element;
};

export type ProgressTrackerProps = Omit<JSX.HTMLAttributes<HTMLDivElement>, "title" | "onChange"> & {
  /** Default "Getting started". */
  title?: string;
  steps: ProgressStep[];
  /** Ticks the open steps one after another, then starts over. Stops as soon as someone interacts. */
  autoPlay?: boolean;
  /** Pause between two automatic steps, in ms. Default 2200. */
  interval?: number;
  onChange?: (steps: ProgressStep[]) => void;
};


export function ProgressTracker(props: ProgressTrackerProps) {
  const labels = useLabels("progressTracker");
  const rest = omit(props, "title", "steps", "autoPlay", "interval", "onChange", "class");
  const title = () => props.title ?? labels().title;
  const locale = useFormatLocale();
  const num = createMemo(() => new Intl.NumberFormat(locale()));
  const initialDone = () => new Set(props.steps.filter((s) => s.done).map((s) => s.id));
  // Derived from the steps, so steps that are still loading suspend instead of being read at
  // mount. A step brings its own done state the first time it appears; after that the toggles win.
  const seen = new Set<string>();
  const [done, setDone] = createSignal<Set<string>>((prev?: Set<string>) => {
    const next = new Set(prev);
    for (const s of props.steps) {
      if (seen.has(s.id)) continue;
      seen.add(s.id);
      if (s.done) next.add(s.id);
    }
    return next;
  });
  const [playing, setPlaying] = createSignal(() => !!props.autoPlay);

  const total = () => props.steps.length;
  const count = () => props.steps.filter((s) => done().has(s.id)).length;

  const toggle = (id: string) => {
    const next = new Set(done());
    if (next.has(id)) next.delete(id);
    else next.add(id);
    setDone(next);
    props.onChange?.(props.steps.map((s) => ({ ...s, done: next.has(s.id) })));
  };

  createEffect(
    () => [playing(), done()] as const,
    ([on, d]) => {
      if (!on) return;
      const open = untrack(() => props.steps.find((s) => !d.has(s.id)));
      const interval = untrack(() => props.interval ?? 2200);
      const t = window.setTimeout(() => (open ? toggle(open.id) : setDone(initialDone())), open ? interval : interval * 2);
      return () => clearTimeout(t);
    },
  );

  return (
    <div
      data-slot="progress-tracker"
      data-complete={count() === total() ? "" : undefined}
      onPointerDown={() => setPlaying(false)}
      onKeyDown={() => setPlaying(false)}
      class={cn("w-full max-w-90 frame-2xl frame-p-1.5 surface-tray", props.class)}
      {...rest}
    >
      <div class="flex items-baseline justify-between gap-3 px-3 pt-2 pb-2.5">
        <h3 dir="auto" title={title()} class="m-0 min-w-0 truncate text-ui font-semibold">
          {title()}
        </h3>
        <span aria-hidden="true" class="text-ui-sm text-muted-foreground tabular-nums">
          <Show when={count() + 1} keyed>
            <span class="inline-block animate-rise text-foreground">{num().format(count())}</span>
          </Show>
          /{num().format(total())}
        </span>
      </div>
      <div class="surface-panel p-1.5">
        <div
          role="progressbar"
          aria-label={title()}
          aria-valuemin={0}
          aria-valuemax={total()}
          aria-valuenow={count()}
          aria-valuetext={labels().done(num().format(count()), num().format(total()))}
          class="mx-2.5 mt-2 mb-2.5 h-1.5 overflow-hidden rounded-full bg-muted"
        >
          <span
            class="relative block h-full origin-left overflow-hidden rounded-full bg-primary transition-transform duration-calm ease-ash motion-reduce:transition-none rtl:origin-right"
            style={{ transform: `scaleX(${total() ? count() / total() : 0})` }}
          >
            {/* A new element replays the sheen each time progress changes. */}
            <Show when={count() + 1} keyed>
              <span class="absolute inset-0 animate-sheen bg-linear-to-r from-transparent via-white/40 to-transparent bg-size-[200%_100%] [animation-iteration-count:1]" />
            </Show>
          </span>
        </div>
        <ul class="m-0 flex list-none flex-col p-0">
          <For each={props.steps}>
            {(step, index) => {
              const checked = () => done().has(step.id);
              return (
                <li class="animate-rise stagger" style={{ "--stagger": Math.min(index(), 12) + 2, "--stagger-step": "60ms" }}>
                  <button
                    type="button"
                    role="checkbox"
                    aria-checked={checked() ? "true" : "false"}
                    onClick={() => toggle(step.id)}
                    class="group/step flex min-h-10 w-full cursor-pointer items-center gap-3 rounded-lg px-2.5 text-start text-ui outline-none transition-colors duration-instant hover:bg-muted/60 focus-key:bg-focus-highlight"
                  >
                    <span
                      aria-hidden="true"
                      class={cn(
                        "grid size-4.5 flex-none place-items-center rounded-full transition-colors duration-quick",
                        checked() ? "bg-primary text-primary-foreground" : "shadow-[inset_0_0_0_1.5px_var(--color-border)]",
                      )}
                    >
                      <svg viewBox="0 0 24 24" class="size-3.5 fill-none stroke-current stroke-3 [stroke-linecap:round] [stroke-linejoin:round]">
                        <path
                          d="M6.5 12.5l3.5 3.5 7.5-8"
                          pathLength={1}
                          stroke-dasharray="1"
                          class="transition-[stroke-dashoffset] duration-standard ease-ash motion-reduce:transition-none"
                          style={{ "stroke-dashoffset": checked() ? 0 : 1 }}
                        />
                      </svg>
                    </span>
                    <span
                      title={step.label || undefined}
                      class={cn("min-w-0 flex-1 truncate transition-colors duration-quick", checked() && "text-muted-foreground line-through decoration-muted-foreground/50")}
                    >
                      {/* An empty label keeps the row's height. */}
                      <span dir="auto">{step.label || " "}</span>
                    </span>
                    <Show when={step.icon}>
                      <span aria-hidden="true" class="grid size-4 flex-none place-items-center text-muted-foreground [&_svg]:size-4">
                        {step.icon}
                      </span>
                    </Show>
                  </button>
                </li>
              );
            }}
          </For>
        </ul>
      </div>
    </div>
  );
}
