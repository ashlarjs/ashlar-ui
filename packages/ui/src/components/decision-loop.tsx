import { cn } from "../lib/utils";
import { Button } from "./button";
import { For } from "solid-js";

export type DecisionLoopProps = {
  /** Classes for the root element. */
  class?: string;
  title: string;
  event: string;
  decision: string;
  score: number;
  rules: readonly { label: string; passed: boolean }[];
  manual: string;
  automatic: string;
  agree: string;
  disagree: string;
  onFeedback: (agree: boolean) => void;
};
export function DecisionLoop(p: DecisionLoopProps) {
  const allowed = () => p.rules.length > 0 && p.rules.every((r) => r.passed);
  return (
    <section
      data-visualization=""
      data-slot="decision-loop"
      aria-label={p.title}
      class={cn(
        "grid min-w-0 gap-3 rounded-xl border border-border/60 bg-card p-4 text-ui-sm text-foreground shadow-sm [overflow-wrap:anywhere]",
        p.class,
      )}
    >
      <strong class="text-ui font-medium">{p.title}</strong>
      <span>{p.event}</span>
      <strong>
        {p.decision} · {Math.round(p.score * 100)}%
      </strong>
      <For each={p.rules}>
        {(r) => (
          <span class={r.passed ? "text-foreground" : "text-destructive-text"}>
            {r.passed ? "✓ " : "× "}
            {r.label}
          </span>
        )}
      </For>
      <p role="status" class="rounded-lg bg-muted p-2">
        {allowed() ? p.automatic : p.manual}
      </p>
      <div class="flex gap-2">
        <Button
          size="sm"
          variant="ghost"
          type="button"
          class="aria-pressed:bg-secondary aria-pressed:text-foreground"
          onClick={() => p.onFeedback(true)}
        >
          {p.agree}
        </Button>
        <Button
          size="sm"
          variant="ghost"
          type="button"
          class="aria-pressed:bg-secondary aria-pressed:text-foreground"
          onClick={() => p.onFeedback(false)}
        >
          {p.disagree}
        </Button>
      </div>
    </section>
  );
}
