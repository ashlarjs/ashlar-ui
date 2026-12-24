import { cn } from "../lib/utils";
import { Progress } from "./progress";
import { Button } from "./button";
import { Show, For, createSignal } from "solid-js";

export type ContextRelayProps = {
  /** Classes for the root element. */
  class?: string;
  title: string;
  steps: readonly {
    label: string;
    note: string;
    items: string[];
    tokens?: number;
    limit?: number;
  }[];
  previous: string;
  next: string;
  lost: string;
};
export function ContextRelay(p: ContextRelayProps) {
  const [chosen, pick] = createSignal(0);
  const now = () => p.steps[chosen()];
  const lost = () => p.steps[chosen() - 1]?.items.filter((v) => !now()?.items.includes(v)) ?? [];
  return (
    <section
      data-visualization=""
      data-slot="context-relay"
      aria-label={p.title}
      class={cn(
        "grid min-w-0 gap-3 rounded-xl border border-border/60 bg-card p-4 text-ui-sm text-foreground shadow-sm [overflow-wrap:anywhere]",
        p.class,
      )}
    >
      <strong class="text-ui font-medium">{p.title}</strong>
      <div class="flex flex-wrap items-center gap-1">
        <For each={p.steps}>
          {(n, i) => (
            <span>
              {i() ? "→ " : ""}
              <Button
                size="sm"
                variant="ghost"
                type="button"
                class="aria-pressed:bg-secondary aria-pressed:text-foreground"
                aria-pressed={chosen() === i() ? "true" : "false"}
                onClick={() => pick(i())}
              >
                {n.label}
              </Button>
            </span>
          )}
        </For>
      </div>
      <Show when={now()}>
        {(step) => (
          <div class="grid gap-2 rounded-lg bg-muted/50 p-3" aria-live="polite">
            <span>
              {step().tokens} / {step().limit}
            </span>
            <Progress
              size="sm"
              aria-label={step().label}
              value={step().tokens}
              max={step().limit}
            />
            <strong>{step().label}</strong>
            <p>{step().note}</p>
            <For each={step().items}>{(item) => <span>✓ {item}</span>}</For>
            <Show when={lost().length}>
              <strong>{p.lost}</strong>
              <For each={lost()}>{(item) => <del class="text-destructive-text">{item}</del>}</For>
            </Show>
          </div>
        )}
      </Show>
      <div class="flex justify-between">
        <Button
          size="sm"
          variant="ghost"
          type="button"
          class="aria-pressed:bg-secondary aria-pressed:text-foreground"
          disabled={!chosen()}
          onClick={() => pick(chosen() - 1)}
        >
          {p.previous}
        </Button>
        <Button
          size="sm"
          variant="ghost"
          type="button"
          class="aria-pressed:bg-secondary aria-pressed:text-foreground"
          disabled={chosen() + 1 >= p.steps.length}
          onClick={() => pick(chosen() + 1)}
        >
          {p.next}
        </Button>
      </div>
    </section>
  );
}
