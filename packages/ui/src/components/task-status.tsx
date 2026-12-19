import type { JSX } from "@solidjs/web";
import { For, Show, createMemo, createSignal, createUniqueId, omit, untrack } from "solid-js";
import { AlertCircleIcon, CheckIcon, ChevronUpIcon } from "../icons";
import { cn } from "../lib/utils";
import { Spinner } from "./spinner";
import { Tooltip, TooltipContent, TooltipTrigger } from "./tooltip";
import { ThinkingLoader, type LoadingIndicator, type ThinkingIndicator } from "./thinking-loader";
import { useLabels } from "./locale-provider";
import type { UiMessages } from "./locale-provider";

/*
 * TaskStatus: a task reporting its progress stage by stage. Collapsed it is one pill showing the
 * current step, its label rolling from step to step the way ThinkingLoader's does; open it lists
 * every step with its state. Drive it from real events: set each step's `state` as the work moves.
 *
 *   <TaskStatus steps={[
 *     { id: "build", label: "Compiling", state: "done" },
 *     { id: "apply", label: "Applying update", state: "active" },
 *   ]} position="bottom-right" />
 *
 * With a `position` it floats in a corner of the viewport; without one it sits in the flow.
 * Under reduced motion labels cross-fade and the indicators hold a still frame.
 */

export type TaskStepState = "pending" | "active" | "done" | "error";

export type TaskStep = {
  id: string;
  label: string;
  state: TaskStepState;
  /** A line under the label when the list is open: a file name, a count, an error. */
  detail?: string;
};

export type TaskStatusPosition = "bottom-right" | "bottom-left" | "top-right" | "top-left" | "bottom-center" | "top-center";

export type TaskStatusProps = Omit<JSX.HTMLAttributes<HTMLDivElement>, "children" | "title"> & {
  steps: TaskStep[];
  /** Float in a corner of the viewport. Leave it out to sit in the flow. */
  position?: TaskStatusPosition;
  /** The pill's label once every step is done. Default "Done". */
  doneLabel?: string;
  /** The mark beside the label. Default "wave". */
  indicator?: ThinkingIndicator | LoadingIndicator;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** The hover and focus hint on the pill. Default: the step the pill names, "Step 2 of 3". */
  hint?: string;
  /** Called as the pointer or focus enters and leaves, e.g. to keep a self-hiding status on screen meanwhile. */
  onHoverChange?: (hovered: boolean) => void;
  /** Strings for translation. */
  labels?: Partial<UiMessages["taskStatus"]>;
};

const POSITIONS: Record<TaskStatusPosition, string> = {
  "bottom-right": "fixed right-4 bottom-4 z-50",
  "bottom-left": "fixed bottom-4 left-4 z-50",
  "top-right": "fixed top-4 right-4 z-50",
  "top-left": "fixed top-4 left-4 z-50",
  "bottom-center": "fixed bottom-4 left-1/2 z-50 -translate-x-1/2",
  "top-center": "fixed top-4 left-1/2 z-50 -translate-x-1/2",
};

function StepMark(props: { state: TaskStepState }) {
  return (
    <span aria-hidden="true" class="grid size-4 flex-none place-items-center">
      {props.state === "done" ? (
        <CheckIcon class="size-3.5 animate-pop text-foreground" />
      ) : props.state === "active" ? (
        <Spinner size={12} />
      ) : props.state === "error" ? (
        <AlertCircleIcon class="size-3.5 text-destructive-text" />
      ) : (
        <span class="size-1.5 rounded-full bg-muted-foreground/40" />
      )}
    </span>
  );
}

export function TaskStatus(props: TaskStatusProps) {
  const labels = useLabels("taskStatus", () => props.labels);
  const rest = omit(props, "steps", "position", "doneLabel", "indicator", "open", "defaultOpen", "onOpenChange", "hint", "onHoverChange", "labels", "class");
  const listId = createUniqueId();
  const [inner, setInner] = createSignal(untrack(() => props.defaultOpen) ?? false);
  const open = () => props.open ?? inner();
  const setOpen = (next: boolean) => {
    if (props.open === undefined) setInner(next);
    props.onOpenChange?.(next);
  };

  const failed = createMemo(() => props.steps.find((s) => s.state === "error"));
  const finished = createMemo(() => props.steps.length > 0 && props.steps.every((s) => s.state === "done"));
  // The step the pill names: the one running, else the first still waiting, else the last.
  const current = createMemo(() => {
    const running = props.steps.findIndex((s) => s.state === "active");
    if (running >= 0) return running;
    const waiting = props.steps.findIndex((s) => s.state === "pending");
    return waiting >= 0 ? waiting : Math.max(props.steps.length - 1, 0);
  });
  const state = () => (failed() ? "error" : finished() ? "done" : "active");
  const hint = () =>
    props.hint ??
    (failed()?.detail ? failed()!.detail! : labels().step(current() + 1, props.steps.length));
  const opensDown = () => !!props.position?.startsWith("top");
  const align = () => (props.position?.endsWith("right") ? "end" : props.position?.endsWith("center") ? "center" : "start");
  const tipSide = () => (props.position?.startsWith("top") ? "bottom" : "top");
  let inside = 0;
  const hover = (delta: 1 | -1) => {
    const was = inside > 0;
    inside = Math.max(0, inside + delta);
    if (was !== inside > 0) props.onHoverChange?.(inside > 0);
  };

  let button: HTMLButtonElement | undefined;
  const onKeyDown: JSX.EventHandler<HTMLDivElement, KeyboardEvent> = (event) => {
    if (event.key === "Escape" && open()) {
      event.stopPropagation();
      setOpen(false);
      button?.focus();
    }
  };

  return (
    <Show when={props.steps.length > 0}>
      <div
        data-slot="task-status"
        data-state={state()}
        data-open={open() ? "" : undefined}
        class={cn(props.position ? POSITIONS[props.position] : "relative w-fit", props.class)}
        onKeyDown={onKeyDown}
        onPointerEnter={() => hover(1)}
        onPointerLeave={() => hover(-1)}
        onFocusIn={() => hover(1)}
        onFocusOut={() => hover(-1)}
        {...rest}
      >
          <ol
            id={listId}
            data-slot="task-status-steps"
            aria-label={labels().steps}
            aria-hidden={open() ? undefined : "true"}
            inert={!open()}
            data-open={open() ? "" : undefined}
            class={cn(
              // Out of the flow, so opening never moves the pill: above it, or below a pill pinned to the top.
              "absolute z-10 flex w-64 max-w-[calc(100vw-2rem)] flex-col gap-0.5 rounded-xl bg-card p-1.5 shadow-surface",
              opensDown() ? "top-full mt-2 origin-top" : "bottom-full mb-2 origin-bottom",
              align() === "end" ? "right-0" : align() === "center" ? "left-1/2 -translate-x-1/2" : "left-0",
              // Closing is quicker than opening, and leaves on the exit curve.
              "invisible scale-[0.96] opacity-0 blur-[2px] transition-[opacity,scale,translate,filter,visibility] duration-standard ease-exit",
              opensDown() ? "-translate-y-1.5" : "translate-y-1.5",
              "data-open:visible data-open:translate-y-0 data-open:scale-100 data-open:opacity-100 data-open:blur-none data-open:duration-calm data-open:ease-ash",
              "motion-reduce:scale-100 motion-reduce:translate-y-0 motion-reduce:blur-none",
            )}
          >
            <For each={props.steps}>
              {(step, i) => (
                <li
                  data-slot="task-status-step"
                  data-state={step.state}
                  style={{ "transition-delay": open() ? `${60 + i() * 35}ms` : "0ms" }}
                  class={cn(
                    "flex items-start gap-2.5 rounded-lg px-2 py-1.5 transition-[opacity,translate] duration-calm ease-ash motion-reduce:translate-y-0",
                    open() ? "translate-y-0 opacity-100" : opensDown() ? "-translate-y-1 opacity-0" : "translate-y-1 opacity-0",
                  )}
                >
                  <span class="mt-0.5">
                    <StepMark state={step.state} />
                  </span>
                  <span class="min-w-0 flex-1">
                    <span
                      class={cn(
                        "block truncate text-ui-sm",
                        step.state === "pending" ? "text-muted-foreground" : "text-foreground",
                        step.state === "error" && "text-destructive-text",
                      )}
                    >
                      {step.label}
                    </span>
                    <Show when={step.detail}>
                      <span class="block truncate text-ui-xs text-muted-foreground">{step.detail}</span>
                    </Show>
                  </span>
                </li>
              )}
            </For>
          </ol>
        <Tooltip side={tipSide()} align={align()}>
        <TooltipTrigger
          ref={button}
          data-slot="task-status-trigger"
          aria-expanded={open() ? "true" : "false"}
          aria-controls={listId}
          onClick={() => setOpen(!open())}
          class="group/ts pointer-events-auto flex h-8 w-fit cursor-pointer items-center gap-2 rounded-full bg-card ps-3 pe-2 text-ui-xs font-medium text-foreground shadow-raised outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <Show
            when={!failed()}
            fallback={
              <span role="alert" class="flex min-w-0 items-center gap-2">
                <AlertCircleIcon class="size-3.5 flex-none text-destructive-text" aria-hidden="true" />
                <span class="max-w-56 truncate">{failed()?.detail ?? failed()?.label}</span>
              </span>
            }
          >
            <ThinkingLoader
              variant="plain"
              size="sm"
              indicator={props.indicator ?? "wave"}
              phases={props.steps.map((s) => s.label)}
              phase={current()}
              done={finished()}
              doneLabel={props.doneLabel ?? labels().done}
            />
          </Show>
          <ChevronUpIcon
            aria-hidden="true"
            class="size-3.5 flex-none text-muted-foreground transition-transform duration-standard ease-ash group-aria-expanded/ts:rotate-180 motion-reduce:transition-none"
          />
        </TooltipTrigger>
          <TooltipContent>{hint()}</TooltipContent>
        </Tooltip>
      </div>
    </Show>
  );
}
