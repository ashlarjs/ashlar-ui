import { Show, createEffect, createSignal, type Accessor } from "solid-js";
import { reducedMotion } from "../lib/motion";
import { cn } from "../lib/utils";
import { useSmoothScroll } from "./smooth-scroll";
import { useLabels } from "./locale-provider";

/*
 * How far through the page (or a SmoothScroll) the reader is, as a bar along an edge or a ring.
 *
 *   <ScrollProgress />                                  // a bar across the top of the page
 *   <ScrollProgress variant="ring" showValue />
 *   <ScrollProgress position="sticky" />                // inside a SmoothScroll or ScrollArea
 *
 * The indicator trails the scroll softly; under reduced motion it follows it exactly.
 */

type CommonProps = {
  /** A custom 0–1 source. Defaults to the nearest SmoothScroll (or the window). */
  progress?: Accessor<number>;
  /** Smooth the indicator. Off automatically under reduced motion. Default true. */
  spring?: boolean;
  /** Accessible name; the indicator is a progressbar. Default "Reading progress". */
  label?: string;
  class?: string;
};

export type ScrollProgressBarProps = CommonProps & {
  variant?: "bar";
  /** Edge the bar sticks to. Default "top". */
  side?: "top" | "bottom";
  /** `fixed` for the page, `sticky` inside a scroll container, `absolute` inside a relative box. Default "fixed". */
  position?: "fixed" | "sticky" | "absolute";
  /** Thickness in px. Default 3. */
  thickness?: number;
  /** Gap in px from the container's edges. A sticky bar defaults to the scroll area's scrollbar inset. */
  inset?: number;
};

export type ScrollProgressRingProps = CommonProps & {
  variant: "ring";
  /** Diameter in px. Default 44. */
  size?: number;
  /** Stroke width in px. Default 3. */
  thickness?: number;
  /** Show the percentage in the middle. */
  showValue?: boolean;
};

export type ScrollProgressProps = ScrollProgressBarProps | ScrollProgressRingProps;

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

/** The 0–1 progress, trailing the source with an exponential follow unless motion is reduced. */
function useProgress(props: CommonProps): Accessor<number> {
  const scroll = useSmoothScroll();
  const source = () => clamp01((props.progress ?? scroll.progress)());
  const [shown, setShown] = createSignal(0);
  let raf = 0;
  let current = 0;
  createEffect(source, (target) => {
    if (props.spring === false || reducedMotion()) {
      current = target;
      setShown(target);
      return;
    }
    cancelAnimationFrame(raf);
    let last = performance.now();
    const step = (now: number) => {
      // About 120ms to close most of the gap, framerate independent.
      const k = 1 - Math.exp(-(now - last) / 70);
      last = now;
      current += (target - current) * k;
      if (Math.abs(target - current) < 0.0005) current = target;
      setShown(current);
      if (current !== target) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  });
  return shown;
}

export function ScrollProgress(props: ScrollProgressProps) {
  return (
    <Show when={props.variant === "ring"} fallback={<ScrollProgressBar {...(props as ScrollProgressBarProps)} />}>
      <ScrollProgressRing {...(props as ScrollProgressRingProps)} />
    </Show>
  );
}

function ScrollProgressBar(props: ScrollProgressBarProps) {
  const labels = useLabels("scrollProgress");
  const value = useProgress(props);
  const top = () => (props.side ?? "top") === "top";
  const sticky = () => props.position === "sticky";
  const thickness = () => props.thickness ?? 3;
  // A sticky bar sits inside a scroll area's frame: inset like its scrollbars, concentric with its corners.
  const gap = () => (props.inset !== undefined ? `${props.inset}px` : sticky() ? "var(--scroll-area-inset, 0px)" : "0px");
  const radius = () => (sticky() ? `max(0px, calc(var(--scroll-area-radius-${props.side ?? "top"}, 0px) - ${gap()}))` : "0px");
  return (
    <div
      role="progressbar"
      aria-label={props.label ?? labels().label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(value() * 100)}
      data-slot="scroll-progress"
      data-variant="bar"
      // Sticky bars take no room in the flow; they overlay the content's edge.
      style={{ height: sticky() ? "0px" : `${thickness()}px` }}
      class={cn("pointer-events-none inset-x-0 z-40", props.position ?? "fixed", top() ? "top-0" : "bottom-0", props.class)}
    >
      {/* A clip box shaped like the frame's corners, so the band bends with them. */}
      <div
        class={cn("absolute flex overflow-hidden", top() ? "items-start" : "items-end")}
        style={{
          left: gap(),
          right: gap(),
          [top() ? "top" : "bottom"]: gap(),
          height: `max(${thickness()}px, ${radius()})`,
          [top() ? "border-top-left-radius" : "border-bottom-left-radius"]: radius(),
          [top() ? "border-top-right-radius" : "border-bottom-right-radius"]: radius(),
        }}
      >
        <div class="w-full overflow-hidden bg-well" style={{ height: `${thickness()}px` }}>
          <div
            data-slot="scroll-progress-indicator"
            class="h-full origin-left rounded-r-full bg-primary rtl:origin-right"
            style={{ transform: `scaleX(${value()})` }}
          />
        </div>
      </div>
    </div>
  );
}

function ScrollProgressRing(props: ScrollProgressRingProps) {
  const labels = useLabels("scrollProgress");
  const value = useProgress(props);
  const size = () => props.size ?? 44;
  const thickness = () => props.thickness ?? 3;
  // Inset from the chip edge so the raised rim stays visible.
  const radius = () => (size() - thickness()) / 2 - 3;
  const circumference = () => 2 * Math.PI * radius();
  return (
    <div
      role="progressbar"
      aria-label={props.label ?? labels().label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(value() * 100)}
      data-slot="scroll-progress"
      data-variant="ring"
      style={{ width: `${size()}px`, height: `${size()}px` }}
      class={cn("relative inline-flex shrink-0 items-center justify-center rounded-full bg-card text-primary-text shadow-raised", props.class)}
    >
      <svg width={size()} height={size()} viewBox={`0 0 ${size()} ${size()}`} class="absolute inset-0 -rotate-90" aria-hidden="true">
        <circle cx={size() / 2} cy={size() / 2} r={radius()} fill="none" stroke-width={thickness()} class="stroke-muted" />
        <circle
          cx={size() / 2}
          cy={size() / 2}
          r={radius()}
          fill="none"
          stroke-width={thickness()}
          stroke-linecap="round"
          class="stroke-current"
          stroke-dasharray={String(circumference())}
          stroke-dashoffset={circumference() * (1 - value())}
        />
      </svg>
      <Show when={props.showValue}>
        <span class="relative text-ui-2xs font-semibold text-foreground tabular-nums" aria-hidden="true">
          {Math.round(value() * 100)}
        </span>
      </Show>
    </div>
  );
}
