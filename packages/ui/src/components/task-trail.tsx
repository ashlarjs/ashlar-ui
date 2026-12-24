import { For, Show, createSignal, onSettled } from "solid-js";
import { cn } from "../lib/utils";
import { Collapsible, CollapsiblePanel, CollapsibleTrigger } from "./collapsible";

export type TaskTrailProps = {
  /** Chronological display labels. The last entry is the active step. */
  steps: readonly string[];
  count?: string;
  /** Unix milliseconds. Omit for resumed jobs without a known start time. */
  startedAt?: number;
  class?: string;
};

function Elapsed(props: { start: number }) {
  const [now, setNow] = createSignal(Date.now());
  onSettled(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  });
  const seconds = () => Math.max(0, Math.floor((now() - props.start) / 1000));
  return (
    <time class="text-muted-foreground tabular-nums" datetime={`PT${seconds()}S`}>
      {Math.floor(seconds() / 60)}:{String(seconds() % 60).padStart(2, "0")}
    </time>
  );
}

/**
 * The step and count are announced from a hidden live region beside the button: screen readers
 * can ignore live regions inside one. The clock stays outside it, so it never announces.
 */
export function TaskTrail(props: TaskTrailProps) {
  return (
    <Show when={props.steps.length > 0}>
      <Collapsible data-slot="task-trail" class={cn("min-w-0 rounded-lg bg-muted/50", props.class)}>
        <span role="status" class="sr-only">
          {[props.steps.at(-1), props.count].filter(Boolean).join(", ")}
        </span>
        <CollapsibleTrigger class="h-auto min-h-10 w-full text-start text-ui-sm focus-key:shadow-none! focus-key:[&_strong]:underline">
          <span class="size-2 shrink-0 rounded-full bg-primary motion-safe:animate-pulse motion-safe:[animation-duration:2.4s]" />
          <span class="flex min-w-0 flex-1 items-center gap-2">
            <strong class="flex-1 font-medium decoration-2 decoration-focus underline-offset-4 [overflow-wrap:anywhere]">
              {props.steps.at(-1)}
            </strong>
            <Show when={props.count}>
              <span class="whitespace-nowrap tabular-nums">{props.count}</span>
            </Show>
          </span>
          <Show when={props.startedAt != null}>
            <Elapsed start={props.startedAt!} />
          </Show>
        </CollapsibleTrigger>
        <CollapsiblePanel>
          <ol class="mx-3 mt-2 mb-3 grid max-h-48 gap-1.5 overflow-y-auto ps-5 text-ui-sm text-muted-foreground">
            <For each={props.steps}>
              {(step, index) => (
                <li
                  aria-current={index() === props.steps.length - 1 ? "step" : undefined}
                  class="list-decimal ps-1 [overflow-wrap:anywhere] aria-[current=step]:font-medium aria-[current=step]:text-foreground"
                >
                  {step}
                </li>
              )}
            </For>
          </ol>
        </CollapsiblePanel>
      </Collapsible>
    </Show>
  );
}
