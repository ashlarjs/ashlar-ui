import type { JSX } from "@solidjs/web";
import { Show, omit } from "solid-js";
import { AutoWidth } from "./auto-width";
import { BottomStackItem } from "./bottom-stack";
import { WithTooltip } from "./tooltip";
import { PauseIcon, PlayIcon, SkipBackIcon, SkipForwardIcon, StopIcon } from "../icons";
import { cn } from "../lib/utils";
import { useLabels } from "./locale-provider";

/*
 * A small floating bar for playback you control elsewhere, such as reading a page aloud: a live
 * status, play/pause, stop, and optional skip buttons and "n of m" progress. It holds no player
 * itself; pass `playing` and the handlers.
 *
 * The bar sits in the bottom stack (centred), so it never hides under a consent card. Its corners
 * follow the control radius, and the buttons inside stay concentric with it.
 *
 * `markSpeaking(el)` marks the block being read with `data-speaking`, which the theme paints with
 * the accent fill and a soft ring, and scrolls it into view.
 */

const mediaButton =
  "relative inline-flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-inner text-foreground outline-none transition-colors duration-instant hover:bg-secondary active:bg-accent focus-key:focus-border disabled:pointer-events-none disabled:opacity-64 pointer-coarse:size-9 [&_svg]:size-4";

export type MediaBarProps = Omit<JSX.HTMLAttributes<HTMLDivElement>, "children"> & {
  /** Playing or paused. */
  playing: boolean;
  /** Called by the play/pause button with the state it asks for. */
  onPlayingChange?: (playing: boolean) => void;
  /** Shows the stop button. */
  onStop?: () => void;
  /** Shows the skip back button. */
  onSkipBack?: () => void;
  /** Shows the skip forward button. */
  onSkipForward?: () => void;
  /** What is playing: `reading` says "Reading aloud", `playing` says "Playing". Default "reading". */
  activity?: "reading" | "playing";
  /** Replaces the status text. Announced politely when it changes. */
  status?: JSX.Element;
  /** The current part, from 1. Shown with `total` as "2/8". */
  current?: number;
  total?: number;
  /** `stack` (default) pins it in the bottom stack; `inline` renders it in place. */
  placement?: "stack" | "inline";
  /** Position in the bottom stack; higher sits closer to the bottom edge. */
  order?: number;
};

/** A floating playback bar with status, play/pause, skip and stop. */
export function MediaBar(props: MediaBarProps) {
  const labels = useLabels("mediaBar");
  const rest = omit(props, "playing", "onPlayingChange", "onStop", "onSkipBack", "onSkipForward", "activity", "status", "current", "total", "placement", "order", "class");
  const text = () => props.status ?? (props.playing ? ((props.activity ?? "reading") === "reading" ? labels().readingAloud : labels().playing) : labels().paused);
  const progress = () => props.current != null && props.total != null && props.total > 0;
  const bar = () => (
    <div
      role="region"
      aria-label={labels().label}
      data-slot="media-bar"
      data-state={props.playing ? "playing" : "paused"}
      class={cn(
        "inline-flex max-w-full items-center gap-0.5 frame-control frame-p-1 bg-popover text-popover-foreground shadow-surface",
        "animate-in fade-in-0 slide-in-from-bottom-2 duration-standard ease-ash motion-reduce:[--tw-enter-translate-y:0]",
        props.class,
      )}
      {...rest}
    >
      {/* The bar eases to the new label's width, so the buttons beside it slide rather than jump. */}
      <AutoWidth data-slot="media-bar-status" aria-live="polite" class="min-w-0 text-ui-sm text-muted-foreground" contentClass="ps-2.5 pe-1.5">
        <Show when={text()} keyed>
          {(t) => <span class="inline-block transition-[opacity,filter] duration-standard ease-ash starting:opacity-0 starting:blur-[2px] motion-reduce:transition-none">{t}</span>}
        </Show>
      </AutoWidth>
      <Show when={progress()}>
        <span data-slot="media-bar-progress" class="pe-1.5 text-ui-sm text-muted-foreground tabular-nums">
          <span aria-hidden="true">
            {props.current}/{props.total}
          </span>
          <span class="sr-only">
            Part {props.current} of {props.total}
          </span>
        </span>
      </Show>
      <Show when={props.onSkipBack}>
        <WithTooltip type="button" data-slot="media-bar-skip-back" tip={labels().skipBack} aria-label={labels().skipBack} class={mediaButton} onClick={() => props.onSkipBack?.()}>
          <SkipBackIcon />
        </WithTooltip>
      </Show>
      <WithTooltip
        type="button"
        data-slot="media-bar-toggle"
        tip={props.playing ? labels().pause : labels().play}
        aria-label={props.playing ? labels().pause : labels().play}
        class={cn(mediaButton, "grid place-items-center *:col-start-1 *:row-start-1 *:transition-[opacity,scale,filter] *:duration-quick")}
        onClick={() => props.onPlayingChange?.(!props.playing)}
      >
        <PauseIcon class={cn(!props.playing && "opacity-0 motion-safe:scale-25 motion-safe:blur-xs")} />
        <PlayIcon class={cn(props.playing && "opacity-0 motion-safe:scale-25 motion-safe:blur-xs")} />
      </WithTooltip>
      <Show when={props.onSkipForward}>
        <WithTooltip type="button" data-slot="media-bar-skip-forward" tip={labels().skipForward} aria-label={labels().skipForward} class={mediaButton} onClick={() => props.onSkipForward?.()}>
          <SkipForwardIcon />
        </WithTooltip>
      </Show>
      <Show when={props.onStop}>
        <WithTooltip type="button" data-slot="media-bar-stop" tip={labels().stop} aria-label={labels().stop} class={mediaButton} onClick={() => props.onStop?.()}>
          <StopIcon />
        </WithTooltip>
      </Show>
    </div>
  );
  return (
    <Show when={props.placement !== "inline"} fallback={bar()}>
      <BottomStackItem order={props.order ?? 0}>{bar()}</BottomStackItem>
    </Show>
  );
}

/** The attribute that marks the block being read; the theme styles `[data-speaking]`. */
export const SPEAKING_ATTRIBUTE = "data-speaking";

// The block markSpeaking marked last, so the next call moves the mark without touching other markup.
let speakingEl: Element | null = null;

/**
 * Marks `el` as the block being read and moves the mark off the block marked before; `null` clears
 * it. Scrolls the block into view unless `scroll` is false (instantly under reduced motion).
 */
export function markSpeaking(el: Element | null, opts: { scroll?: boolean } = {}) {
  if (typeof document === "undefined") return;
  if (speakingEl && speakingEl !== el) speakingEl.removeAttribute(SPEAKING_ATTRIBUTE);
  speakingEl = el;
  if (!el) return;
  el.setAttribute(SPEAKING_ATTRIBUTE, "");
  if (opts.scroll !== false) {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollIntoView({ block: "nearest", behavior: reduce ? "auto" : "smooth" });
  }
}
