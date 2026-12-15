import { dynamic, type JSX } from "@solidjs/web";
import { For, Show, createEffect, createMemo, createSignal, omit, untrack } from "solid-js";
import { pauseOffscreen, reducedMotion, watchVisible } from "../lib/motion";
import { cn } from "../lib/utils";
import { TextCascade } from "./text-cascade";
import { TextShimmer } from "./text-shimmer";

/*
 * A small "the model is working" pill: a spinner of eight rays and a label with a light sweeping
 * over it. The label walks through phases (Thinking → Searching the web → …), rolling from one to
 * the next while the pill glides to its new width. When done, the spinner turns into a check and
 * the label settles on "Thought for 6s".
 *
 *   <ThinkingLoader done={finished()} />
 *   <ThinkingLoader phases={["Planning", "Running tools"]} phase={step()} />
 *
 * `indicator` swaps the rays for a dot wave, an orbiting dot, twinkling stars or a comet on a
 * figure-eight; `timer` counts the seconds while it works.
 *
 * Under reduced motion the indicators hold a still frame and the labels cross-fade.
 */

export type ThinkingLoaderProps = Omit<JSX.HTMLAttributes<HTMLSpanElement>, "children"> & {
  /** Labels to walk through, one after another. */
  phases?: string[];
  /** Time per phase, in ms. Default 2200. */
  interval?: number;
  /** Show a specific phase instead of advancing on a timer, e.g. from your stream events. */
  phase?: number;
  /** Start over after the last phase instead of holding it. */
  loop?: boolean;
  /** Finished: the spinner turns into a check and the label into `doneLabel`. */
  done?: boolean;
  /** The label once done: a string, or a function of the seconds since the loader started. */
  doneLabel?: string | ((seconds: number) => string);
  size?: "sm" | "md";
  /** "pill" is a raised capsule; "plain" is just the spinner and the label, e.g. inside a chat bubble. */
  variant?: "pill" | "plain";
  /**
   * The mark beside the label. Default "rays". Or any indicator from the loading set, passed as
   * the component itself (`indicator={Blocks}`); it turns into the check when done too.
   */
  indicator?: ThinkingIndicator | LoadingIndicator;
  /** Count the seconds after the label while it works. */
  timer?: boolean;
};

/** Any indicator from the loading set fits: it takes a size and a class. */
export type LoadingIndicator = (props: { size?: number; class?: string }) => JSX.Element;

export type ThinkingIndicator = "rays" | "wave" | "spin" | "stars" | "infinity";

const DEFAULT_PHASES = ["Thinking", "Searching the web", "Reading sources", "Writing response"];
const RAYS = Array.from({ length: 8 }, (_, i) => i);

// Dot grid: a comet whose head travels across (wave) or round (spin) a 3x3 grid.
const CELLS = Array.from({ length: 9 }, (_, i) => i);
const DOT_SEED = [0.55, 0.3, 0.15, 0.85, 0.55, 0.3, 1, 0.85, 0.55];
function dotPhase(kind: "wave" | "spin", i: number) {
  const col = i % 3;
  const row = Math.floor(i / 3);
  if (kind === "wave") return ((col + row) / 4) * 0.75;
  return (Math.atan2(row - 1, col - 1) / (2 * Math.PI) + 1) % 1;
}
function dotOpacity(kind: "wave" | "spin", i: number, phase: number) {
  if (kind === "spin" && i === 4) return 0.12;
  const behind = (phase - dotPhase(kind, i) + 1) % 1;
  return 0.12 + 0.88 * Math.max(0, 1 - behind / 0.3) ** 1.5;
}

const STARS = [
  { x: 50, y: 46, s: 1 },
  { x: 16, y: 20, s: 0.55 },
  { x: 84, y: 24, s: 0.45 },
  { x: 80, y: 78, s: 0.55 },
  { x: 20, y: 80, s: 0.4 },
];
const STAR = "M12 0C13 7 17 11 24 12C17 13 13 17 12 24C11 17 7 13 0 12C7 11 11 7 12 0Z";
const EIGHT = "M28 14C33 5 47 5 47 14C47 23 33 23 28 14C23 5 9 5 9 14C9 23 23 23 28 14Z";

const took = (s: number) => {
  if (s < 60) return `${s}s`;
  const m = Math.floor(s / 60);
  if (m < 60) return `${m}m ${s % 60}s`;
  const h = Math.floor(m / 60);
  return h < 24 ? `${h}h ${String(m % 60).padStart(2, "0")}m` : `${Math.floor(h / 24)}d ${h % 24}h`;
};

export function ThinkingLoader(props: ThinkingLoaderProps) {
  const rest = omit(props, "phases", "interval", "phase", "loop", "done", "doneLabel", "size", "variant", "indicator", "timer", "class", "ref");
  const phases = createMemo(() => {
    const given = (props.phases ?? DEFAULT_PHASES).map((p) => String(p ?? ""));
    return given.length ? given : DEFAULT_PHASES.slice(0, 1);
  });
  const [step, setStep] = createSignal(0);
  let started = Date.now();
  let root: HTMLSpanElement | undefined;
  const [seconds, setSeconds] = createSignal<number | null>(null);

  // Freeze the elapsed time when it finishes; start over when it runs again.
  createEffect(
    () => !!props.done,
    (done) => {
      if (done && untrack(seconds) === null) setSeconds(Math.max(1, Math.round((Date.now() - started) / 1000)));
      if (!done && untrack(seconds) !== null) {
        setSeconds(null);
        started = Date.now();
        setStep(0);
      }
    },
  );

  createEffect(
    () => [!!props.done, props.phase !== undefined && Number.isFinite(props.phase), phases().length, props.interval, !!props.loop] as const,
    ([done, driven, count, intervalProp, loop]) => {
      if (done || driven || count < 2) return;
      const interval = intervalProp && intervalProp > 0 ? Math.max(intervalProp, 200) : 2200;
      const id = window.setInterval(() => setStep((s) => (s + 1 < count ? s + 1 : loop ? 0 : s)), interval);
      return () => window.clearInterval(id);
    },
  );

  const label = () => {
    if (props.done) {
      const s = seconds() ?? 1;
      const d = props.doneLabel ?? ((n: number) => `Thought for ${took(n)}`);
      return typeof d === "function" ? d(s) : d;
    }
    const wanted = props.phase !== undefined && Number.isFinite(props.phase) ? Math.floor(props.phase) : step();
    return phases()[Math.min(Math.max(wanted, 0), phases().length - 1)] ?? "";
  };

  const indicator = () => props.indicator ?? "rays";
  const loadingMark = () => {
    const mark = indicator();
    return typeof mark === "function" ? mark : undefined;
  };
  const LoadingMark = dynamic(() => loadingMark() ?? "span");
  let spinner: SVGSVGElement | undefined;
  let comet: SVGPathElement | undefined;
  // Each ray brightens in turn, so the light walks round the circle; the comet runs the eight.
  createEffect(indicator, (kind) => {
    if (reducedMotion()) return;
    let stop = () => {};
    const id = requestAnimationFrame(() => {
      if (kind === "rays" && spinner)
        runs = Array.from(spinner.querySelectorAll("line")).map((line, i) =>
          line.animate([{ opacity: 1 }, { opacity: 0.18 }], { duration: 800, iterations: Infinity, delay: (i - 8) * 100 }),
        );
      if (kind === "infinity" && comet)
        runs = [comet.animate([{ strokeDashoffset: 0 }, { strokeDashoffset: -100 }], { duration: 1200, iterations: Infinity })];
      if (root && runs.length) stop = pauseOffscreen(root, () => runs);
    });
    let runs: Animation[] = [];
    return () => {
      cancelAnimationFrame(id);
      stop();
      runs.forEach((r) => r.cancel());
    };
  });

  // The dot grids step a phase every 80ms; the opacity transition smooths the steps.
  const [dots, setDots] = createSignal(DOT_SEED);
  createEffect(
    () => [indicator(), !!props.done] as const,
    ([kind, done]) => {
      if ((kind !== "wave" && kind !== "spin") || done || reducedMotion()) return;
      let phase = 0;
      let onScreen = true;
      const unwatch = root ? watchVisible(root, (v) => (onScreen = v)) : () => {};
      const id = window.setInterval(() => {
        if (!onScreen) return;
        phase = (phase + 0.125) % 1;
        setDots(CELLS.map((i) => dotOpacity(kind, i, phase)));
      }, 80);
      return () => {
        unwatch();
        window.clearInterval(id);
      };
    },
  );

  // Seconds since it started, for `timer`.
  const [elapsed, setElapsed] = createSignal(0);
  createEffect(
    () => !!props.timer && !props.done,
    (running) => {
      if (!running) return;
      const id = window.setInterval(() => setElapsed((Date.now() - started) / 1000), 100);
      return () => window.clearInterval(id);
    },
  );

  const sm = () => props.size === "sm";
  return (
    <span
      ref={(node: HTMLSpanElement) => {
        root = node;
        if (typeof props.ref === "function") (props.ref as (el: HTMLSpanElement) => void)(node);
      }}
      data-slot="thinking-loader"
      data-size={props.size ?? "md"}
      data-variant={props.variant ?? "pill"}
      data-done={props.done ? "" : undefined}
      role="status"
      aria-live="polite"
      class={cn(
        "group/tl inline-flex max-w-full items-center align-middle leading-none text-muted-foreground",
        sm() ? "h-7 gap-1.75 text-ui-sm" : "h-8.5 gap-2 text-ui",
        props.variant !== "plain" && cn("rounded-full border border-border bg-card shadow-raised", sm() ? "ps-2.5 pe-3" : "ps-3 pe-3.5"),
        props.class,
      )}
      {...rest}
    >
      <span aria-hidden="true" class={cn("relative flex-none", sm() ? "size-3.25" : "size-3.75")}>
        <span class="absolute inset-0 transition-[opacity,scale,rotate] duration-slow ease-ash group-data-done/tl:scale-60 group-data-done/tl:-rotate-45 group-data-done/tl:opacity-0">
          <Show when={loadingMark()}>
            <LoadingMark size={sm() ? 13 : 15} class="absolute inset-0 text-foreground" />
          </Show>
          <Show when={indicator() === "rays"}>
        <svg
          ref={spinner}
          viewBox="0 0 16 16"
          class="absolute inset-0 size-full overflow-visible stroke-foreground"
        >
          <For each={RAYS}>
            {(i) => (
              <line
                x1="8"
                y1="1.75"
                x2="8"
                y2="4.75"
                transform={`rotate(${i * 45} 8 8)`}
                stroke-width="1.6"
                stroke-linecap="round"
                // Without motion the rays hold a still gradient.
                opacity={0.18 + (i / 8) * 0.82}
              />
            )}
          </For>
        </svg>
          </Show>
          <Show when={indicator() === "wave" || indicator() === "spin"}>
            <span class="absolute inset-0 grid grid-cols-3 gap-px p-px">
              <For each={CELLS}>
                {(i) => (
                  <span
                    class="rounded-[1px] bg-foreground transition-opacity duration-standard ease-linear"
                    style={{ opacity: String(dots()[i]) }}
                  />
                )}
              </For>
            </span>
          </Show>
          <Show when={indicator() === "stars"}>
            <For each={STARS}>
              {(star, i) => (
                <svg
                  viewBox="0 0 24 24"
                  class="absolute fill-foreground motion-safe:animate-twinkle"
                  style={{
                    width: `${star.s * 70}%`,
                    height: `${star.s * 70}%`,
                    left: `${star.x}%`,
                    top: `${star.y}%`,
                    translate: "-50% -50%",
                    "animation-delay": `${i() * 0.2}s`,
                  }}
                >
                  <path d={STAR} />
                </svg>
              )}
            </For>
          </Show>
          <Show when={indicator() === "infinity"}>
            <svg viewBox="0 0 56 28" class="absolute top-1/2 left-1/2 w-[180%] -translate-1/2 overflow-visible fill-none stroke-foreground stroke-[3]">
              <path d={EIGHT} opacity="0.15" />
              <path ref={comet} d={EIGHT} pathLength={100} stroke-linecap="round" stroke-dasharray="14 86" />
            </svg>
          </Show>
        </span>
        <svg
          viewBox="0 0 16 16"
          class="absolute inset-0 size-full scale-60 fill-none stroke-foreground stroke-[1.8] opacity-0 transition-[opacity,scale] duration-slow ease-ash [stroke-linecap:round] [stroke-linejoin:round] group-data-done/tl:scale-100 group-data-done/tl:opacity-100"
        >
          <path
            d="M3.5 8.4 6.6 11.3 12.5 4.9"
            pathLength={1}
            stroke-dasharray="1"
            class="transition-[stroke-dashoffset] delay-120 duration-calm ease-ash [stroke-dashoffset:1] group-data-done/tl:[stroke-dashoffset:0] motion-reduce:transition-none"
          />
        </svg>
      </span>
      {/* One label from start to finish, so "Done" rolls in like every phase did instead of being
          swapped in; finishing only drops the shimmer's mask. */}
      <TextShimmer class={cn("min-w-0", props.done && "[mask-image:none]! [-webkit-mask-image:none]!")}>
        <TextCascade text={label()} />
      </TextShimmer>
      <Show when={!props.done}>
        <Show when={props.timer}>
          <span aria-hidden="true" class="flex-none font-mono text-ui-xs text-muted-foreground/72 tabular-nums">
            {elapsed().toFixed(1)}s
          </span>
        </Show>
      </Show>
    </span>
  );
}
