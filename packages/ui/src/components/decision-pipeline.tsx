import { cn } from "../lib/utils";
import { Button } from "./button";
import { Show, For, createSignal } from "solid-js";

export type DecisionPipelineProps = {
  /** Classes for the root element. */
  class?: string;
  title: string;
  steps: readonly {
    label: string;
    input: string;
    output: string;
    type: string;
    cost: number;
    model: string;
  }[];
  format: (n: number) => string;
};
export function DecisionPipeline(p: DecisionPipelineProps) {
  const [index, pick] = createSignal(0);
  const stage = () => p.steps[index()];
  return (
    <section
      data-visualization=""
      data-slot="decision-pipeline"
      aria-label={p.title}
      class={cn(
        "grid min-w-0 gap-3 rounded-xl border border-border/60 bg-card p-4 text-ui-sm text-foreground shadow-sm [overflow-wrap:anywhere]",
        p.class,
      )}
    >
      <strong class="text-ui font-medium">{p.title}</strong>
      <div class="flex flex-wrap items-center gap-2">
        <For each={p.steps}>
          {(n, i) => (
            <span>
              {i() ? "→ " : ""}
              <Button
                size="sm"
                variant="ghost"
                type="button"
                class="aria-pressed:bg-secondary aria-pressed:text-foreground"
                aria-pressed={i() === index() ? "true" : "false"}
                onClick={() => pick(i())}
              >
                {n.label}
              </Button>
            </span>
          )}
        </For>
      </div>
      <Show when={stage()}>
        {(n) => (
          <div class="grid gap-2 rounded-lg bg-muted p-3">
            <strong>
              {n().model} · {p.format(n().cost)}
            </strong>
            <code>{n().input}</code>
            <code>
              → {n().type} · {n().output}
            </code>
          </div>
        )}
      </Show>
      <span class="text-end tabular-nums">
        Σ {p.format(p.steps.reduce((a, v) => a + v.cost, 0))}
      </span>
    </section>
  );
}
