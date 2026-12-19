import type { JSX } from "@solidjs/web";
import { For, Show, createContext, createEffect, createMemo, createSignal, omit, onSettled, untrack, useContext } from "solid-js";
import { AlertCircleIcon } from "../icons";
import { reducedMotion } from "../lib/motion";
import { cn } from "../lib/utils";
import { VirtualItems } from "../lib/virtual-items";
import { TextShimmer } from "./text-shimmer";
import { ThinkingLoader } from "./thinking-loader";
import { useLabels } from "./locale-provider";

/*
 * AgentLog: what an agent did, drawing itself down the page. Each step blurs in as it lands and a
 * curved guide strokes itself alongside, one pen from row to row. While the agent works, a
 * "Working" line sits loose at the bottom, off the guide, because it hasn't happened yet.
 *
 * Drive it from real events: append to `steps` as they arrive (keep earlier step objects as they
 * are, so only the new row animates). For a replay or a demo, `pace` reveals the list one step at
 * a time instead.
 *
 *   <AgentLog steps={steps()} running={!done()} />
 *
 * Steps present on first render appear at once; only later ones animate. Under reduced motion
 * nothing moves.
 *
 * Past 100 steps only the rows in view of the scrolling container (or the page) render (`virtualized` to
 * choose). A row scrolled back into view doesn't animate again.
 */

const VIRTUAL_THRESHOLD = 100;

export type AgentLogStep = {
  label: string;
  /** A second line: a source, a file, a short result. */
  detail?: JSX.Element;
  /** "running" shimmers the label; "error" marks it in the destructive colour. Default "done". */
  status?: "done" | "running" | "error";
  /** Replaces the status mark before the label. */
  icon?: JSX.Element;
  /** Sub-steps, drawn as a branch of this row. */
  steps?: AgentLogStep[];
};

export type AgentLogProps = Omit<JSX.HTMLAttributes<HTMLDivElement>, "children"> & {
  steps: AgentLogStep[];
  /** Show the working line at the bottom. */
  running?: boolean;
  /** Label of the working line. Default "Working". */
  workingLabel?: string;
  /** Reveal the steps one at a time, this many ms apart, instead of all at once. */
  pace?: number;
  /** Called once a paced reveal has shown every step. */
  onComplete?: () => void;
  /** Render only the top-level rows in view of the scrolling container (or the page). Default: on past 100 steps. */
  virtualized?: boolean;
};

// Branch geometry: the elbow sits at the first line of the row, not its middle, so a wrapped label
// still branches where it starts. 14px is half the 20px line plus the row's 4px top padding.
const BRANCH_Y = 14;
const BRANCH_R = 6;
const BRANCH_PATH = `M0.5 0 V${BRANCH_Y - BRANCH_R} Q0.5 ${BRANCH_Y} ${0.5 + BRANCH_R} ${BRANCH_Y} H11.5`;
const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";

/** The log's animation state: whether it animates at all, the steps that just arrived, and those already shown. */
type LogState = { animate: () => boolean; arrived: () => Set<AgentLogStep>; seen: WeakSet<AgentLogStep> };
const LogContext = createContext<LogState>({ animate: () => false, arrived: () => new Set(), seen: new WeakSet() });
/** Whether marks created now in this row should animate: a new step, or a new mark in a row already shown. */
const AnimateContext = createContext<() => boolean>(() => false);

const stepKeys = new WeakMap<AgentLogStep, string>();
let nextStepKey = 0;
const keyOf = (step: AgentLogStep) => {
  let key = stepKeys.get(step);
  if (key === undefined) stepKeys.set(step, (key = `s${nextStepKey++}`));
  return key;
};

function animateIn(el: HTMLElement) {
  const h = el.offsetHeight;
  // The row grows a touch faster than the text sharpens, so the space is ready before the words.
  el.animate(
    [
      { height: "0px", opacity: 0, filter: "blur(6px)", translate: "0 4px" },
      { height: `${h}px`, opacity: 1, filter: "blur(0px)", translate: "0 0" },
    ],
    { duration: 420, easing: EASE },
  );
}

function Guide(props: { first: boolean; last: boolean }) {
  const animate = useContext(AnimateContext);
  const fresh = untrack(animate);
  // Read before mount: a prop getter can't be read inside onSettled.
  const first = untrack(() => props.first);
  let branch: SVGPathElement | undefined;
  onSettled(() => {
    // The pen covers the tail of the row above first, then turns into this row.
    if (fresh && branch)
      branch.animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], {
        duration: 140,
        delay: first ? 0 : 120,
        easing: "linear",
        fill: "backwards",
      });
  });
  return (
    <span aria-hidden="true" class="pointer-events-none absolute inset-y-0 start-0 w-3 text-muted-foreground/40">
      <svg width="12" height={BRANCH_Y + 1} viewBox={`0 0 12 ${BRANCH_Y + 1}`} fill="none" class="absolute start-0 top-0 rtl:-scale-x-100">
        <path ref={branch} d={BRANCH_PATH} stroke="currentColor" pathLength={1} stroke-dasharray="1" />
      </svg>
      <Show when={!props.last}>
        <Trunk />
      </Show>
    </span>
  );
}

/** The line from this row's corner down to the next row; it appears when a row lands below. */
function Trunk() {
  const animate = useContext(AnimateContext);
  let el!: HTMLSpanElement;
  onSettled(() => {
    if (untrack(animate)) el.animate([{ scale: "1 0" }, { scale: "1 1" }], { duration: 120, easing: "linear" });
  });
  return <span ref={el} class="absolute start-0 w-px origin-top bg-current" style={{ top: `${BRANCH_Y - BRANCH_R}px`, bottom: "0" }} />;
}

function StepList(props: { steps: AgentLogStep[]; nested?: boolean; virtualized?: boolean }) {
  return (
    <Show
      when={props.virtualized}
      fallback={
        <ul class={cn("flex flex-col", props.nested && "relative ms-2")}>
          <For each={props.steps}>
            {(step, i) => <Row step={step} first={i() === 0} last={i() === props.steps.length - 1} nested={props.nested} />}
          </For>
        </ul>
      }
    >
      <VirtualItems
        list
        items={props.steps}
        value={keyOf}
        estimateSize={28}
        rowSelector={(key) => `[data-step-key="${key}"]`}
        class="flex flex-col"
      >
        {(step) => <Row step={step} first={props.steps[0] === step} last={props.steps.at(-1) === step} />}
      </VirtualItems>
    </Show>
  );
}

function Row(props: { step: AgentLogStep; first: boolean; last: boolean; nested?: boolean }) {
  const log = useContext(LogContext);
  const parent = useContext(AnimateContext);
  // Fresh only when the step has just landed: a top-level step in the latest update, or a sub-step
  // added to a row already on screen. A virtual row scrolling into view stays still.
  const step = untrack(() => props.step);
  const fresh = !log.seen.has(step) && untrack(() => (props.nested ? parent() : log.animate() && log.arrived().has(step)));
  log.seen.add(step);
  // Marks that appear later in a row already on screen (the trunk, once a row lands below) animate.
  const [mounted, setMounted] = createSignal(false, { ownedWrite: true });
  const animate = () => log.animate() && (fresh || mounted());
  let el!: HTMLLIElement;
  onSettled(() => {
    setMounted(true);
    if (fresh) animateIn(el);
  });
  const status = () => props.step.status ?? "done";
  return (
    <li
      ref={el}
      data-slot="agent-log-step"
      data-step-key={props.nested ? undefined : keyOf(props.step)}
      data-status={status()}
      class="relative overflow-hidden ps-4"
    >
      <AnimateContext value={animate}>
        <Guide first={props.first && !props.nested} last={props.last} />
        <div class="flex min-w-0 items-start gap-1.5 py-1 text-ui leading-5">
          <Show when={props.step.icon ?? (status() === "error" ? <AlertCircleIcon /> : undefined)}>
            {(icon) => (
              <span aria-hidden="true" class={cn("flex h-5 flex-none items-center [&_svg]:size-3.5", status() === "error" ? "text-destructive-text" : "text-muted-foreground")}>
                {icon()}
              </span>
            )}
          </Show>
          <div class="min-w-0 flex-1">
            <Show
              when={status() === "running"}
              fallback={<span class={cn(status() === "error" ? "text-destructive-text" : "text-foreground")}>{props.step.label}</span>}
            >
              <TextShimmer>{props.step.label}</TextShimmer>
            </Show>
            <Show when={props.step.detail}>
              <div class="text-ui-sm text-muted-foreground">{props.step.detail}</div>
            </Show>
          </div>
        </div>
        <Show when={props.step.steps?.length}>
          <div class="relative">
            {/* Drops from this row into the nested trunk, so the branch doesn't start in mid-air. */}
            <span aria-hidden="true" class="pointer-events-none absolute -top-1.5 start-2 h-1.5 w-px bg-muted-foreground/40" />
            <StepList steps={props.step.steps!} nested />
          </div>
        </Show>
      </AnimateContext>
    </li>
  );
}

export function AgentLog(props: AgentLogProps) {
  const labels = useLabels("agentLog");
  const rest = omit(props, "steps", "running", "workingLabel", "pace", "onComplete", "virtualized", "class");
  const [ready, setReady] = createSignal(false);
  onSettled(() => {
    setReady(true);
  });
  const animate = () => ready() && !reducedMotion();

  // Paced reveal: one more step every `pace` ms.
  const [shown, setShown] = createSignal(untrack(() => (props.pace ? 0 : Infinity)));
  createEffect(
    () => [props.pace, shown(), props.steps.length] as const,
    ([pace, n, total]) => {
      if (!pace) return;
      if (n >= total) {
        if (total) props.onComplete?.();
        return;
      }
      const id = window.setTimeout(() => setShown(n + 1), n === 0 ? Math.min(pace, 320) : pace);
      return () => window.clearTimeout(id);
    },
  );
  const steps = () => (props.pace ? props.steps.slice(0, shown()) : props.steps);
  // The steps new since the last update; none until the first paint is done.
  let known = new Set<AgentLogStep>();
  const arrived = createMemo(() => {
    const list = steps();
    const fresh = ready() ? new Set(list.filter((s) => !known.has(s))) : new Set<AgentLogStep>();
    known = new Set(list);
    return fresh;
  });
  const log: LogState = { animate, arrived, seen: new WeakSet() };
  const virtualized = () => props.virtualized ?? steps().length > VIRTUAL_THRESHOLD;
  // Virtual rows mount as they scroll into view, which a live region would read out as news: the
  // list goes quiet and a hidden line announces each step as it lands instead.
  const latest = () => (ready() ? steps().at(-1)?.label : undefined);

  return (
    <div data-slot="agent-log" role="log" aria-live={virtualized() ? "off" : "polite"} class={cn("flex flex-col", props.class)} {...rest}>
      <LogContext value={log}>
        <Show when={virtualized()}>
          <span class="sr-only" aria-live="polite">
            {latest()}
          </span>
        </Show>
        <StepList steps={steps()} virtualized={virtualized()} />
        <Show when={props.running}>
          <div class="py-1">
            <ThinkingLoader variant="plain" size="sm" indicator="stars" phases={[props.workingLabel ?? labels().working]} />
          </div>
        </Show>
      </LogContext>
    </div>
  );
}
