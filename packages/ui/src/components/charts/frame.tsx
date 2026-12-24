import type { JSX } from "@solidjs/web";
import { createEffect, createSignal, Show, untrack, type Accessor } from "solid-js";
import { animate } from "motion";
import { cn } from "../../lib/utils";
import { DURATION, EASE_OUT, reducedMotion } from "../../lib/motion";
import { createParentSize, type HoverSource } from "./chart";
import { useLabels } from "../locale-provider";

/** Which item (slice, node, task) is active, and whether a pointer or the keyboard chose it. */
export function createItemHover() {
  const [active, setActiveSignal] = createSignal<number | null>(null);
  const [source, setSource] = createSignal<HoverSource>("pointer");
  return {
    active,
    source,
    setActive: (i: number | null, src: HoverSource = "pointer") => {
      setSource(src);
      setActiveSignal(i);
    },
  };
}

export type ItemHover = ReturnType<typeof createItemHover>;

/** 0 → 1 once, after the chart first has a size. Stays 1 under reduced motion or `enabled: false`. */
export function createReveal(ready: Accessor<boolean>, enabled: Accessor<boolean | undefined>, duration = DURATION.slow * 1.6) {
  const [progress, setProgress] = createSignal(untrack(() => (enabled() === false ? 1 : 0)));
  let done = false;
  createEffect(ready, (r) => {
    if (!r || done) return;
    done = true;
    if (untrack(enabled) === false || reducedMotion()) {
      setProgress(1);
      return;
    }
    const controls = animate(0, 1, {
      duration,
      ease: EASE_OUT as unknown as [number, number, number, number],
      onUpdate: setProgress,
    });
    return () => controls.stop();
  });
  return progress;
}

export interface ItemChartFrameProps {
  hover: ItemHover;
  /** Number of items the arrow keys move through. */
  count: number;
  /** Words for item `i`, announced when the keyboard moves to it. */
  describe: (i: number) => string;
  "aria-label"?: string;
  "aria-description"?: string;
  aspectRatio?: string;
  height?: number;
  class?: string;
  /** Rendered once the frame has a size. */
  children: (size: { width: Accessor<number>; height: Accessor<number> }) => JSX.Element;
  /** Below the plot: a legend or a caption. */
  footer?: JSX.Element;
}

/**
 * The focusable, measured box for charts made of discrete items. Arrow keys (and Home, End) move
 * the active item, Escape clears it, and a polite live region reads the item out.
 */
export function ItemChartFrame(props: ItemChartFrameProps) {
  const labels = useLabels("chart");
  let box: HTMLDivElement | undefined;
  const size = createParentSize(() => box);
  const [announcement, setAnnouncement] = createSignal("");
  createEffect(
    () => (props.hover.source() === "keyboard" ? props.hover.active() : null),
    (i) => {
      if (i != null) setAnnouncement(props.describe(i));
    },
  );
  function onKeyDown(e: KeyboardEvent) {
    const n = props.count;
    if (!n) return;
    const cur = props.hover.active();
    let next: number | null = cur;
    if (e.key === "ArrowRight" || e.key === "ArrowDown") next = cur == null ? 0 : (cur + 1) % n;
    else if (e.key === "ArrowLeft" || e.key === "ArrowUp") next = cur == null ? n - 1 : (cur - 1 + n) % n;
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = n - 1;
    else if (e.key === "Escape") next = null;
    else return;
    e.preventDefault();
    props.hover.setActive(next, "keyboard");
  }
  return (
    <div data-slot="chart" class={cn("flex w-full min-w-0 flex-col gap-3", props.class)}>
      <div
        ref={box}
        data-slot="chart-plot"
        role="group"
        aria-roledescription="chart"
        aria-label={props["aria-label"] ?? labels().chart}
        aria-description={props["aria-description"]}
        tabindex={0}
        onKeyDown={onKeyDown}
        onPointerLeave={() => props.hover.setActive(null)}
        onBlur={() => props.hover.source() === "keyboard" && props.hover.setActive(null)}
        class="relative w-full rounded-inner outline-none select-none focus-key:focus-border"
        style={props.height != null ? { height: `${props.height}px` } : { "aspect-ratio": props.aspectRatio ?? "1 / 1" }}
      >
        <Show when={size.width() > 0 && size.height() > 0}>{props.children(size)}</Show>
        <span role="status" aria-live="polite" aria-atomic="true" class="sr-only">
          {announcement()}
        </span>
      </div>
      {props.footer}
    </div>
  );
}

/** A small floating panel for item charts, placed at `x`, `y` inside the frame. */
export function ItemTooltip(props: { x: number; y: number; width: number; children: JSX.Element }) {
  return (
    <div
      aria-hidden="true"
      data-slot="chart-tooltip"
      class="motion-safe:animate-in motion-safe:fade-in-0 motion-safe:duration-100 motion-safe:ease-out motion-safe:transition-transform pointer-events-none absolute top-0 left-0 z-10 frame-md border border-border/60 bg-popover text-popover-foreground shadow-surface px-3 py-2 text-ui-sm whitespace-nowrap text-popover-foreground"
      style={{
        transform: `translate(${props.x > props.width / 2 ? `calc(${props.x - 12}px - 100%)` : `${props.x + 12}px`}, calc(${props.y}px - 50%))`,
      }}
    >
      {props.children}
    </div>
  );
}
