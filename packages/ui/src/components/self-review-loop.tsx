import { cn } from "../lib/utils";
import { Button } from "./button";
import { Show, For, createSignal, createMemo } from "solid-js";

export type SelfReviewLoopProps = {
  /** Classes for the root element. */
  class?: string;
  title: string;
  rounds: readonly { label: string; score: number; critique: string; revision: string }[];
  target: number;
};
export function SelfReviewLoop(p: SelfReviewLoopProps) {
  const [id, pick] = createSignal<number>();
  const active = () => id() ?? p.rounds.length - 1;
  const points = createMemo(() => {
    const count = p.rounds.length * 48;
    return Array.from({ length: count + 1 }, (_, i) => {
      const angle = (i * Math.PI) / 24,
        radius = 20 + (54 * i) / Math.max(1, count);
      return 80 + radius * Math.cos(angle) + "," + (80 + radius * Math.sin(angle));
    });
  });
  const round = () => p.rounds[active()];
  return (
    <section
      data-visualization=""
      data-slot="self-review-loop"
      aria-label={p.title}
      class={cn(
        "grid min-w-0 gap-3 rounded-xl border border-border/60 bg-card p-4 text-ui-sm text-foreground shadow-sm [overflow-wrap:anywhere]",
        p.class,
      )}
    >
      <strong class="text-ui font-medium">{p.title}</strong>
      <div class="flex flex-wrap items-center gap-3">
        <svg viewBox="0 0 160 160" class="size-40" aria-hidden="true">
          <polyline
            stroke="var(--border)"
            stroke-width="3"
            fill="none"
            points={points().join(" ")}
          />
          <polyline
            stroke="var(--primary)"
            stroke-width="2"
            fill="none"
            points={points()
              .slice(0, (active() + 1) * 48 + 1)
              .join(" ")}
          />
          <text x="80" y="84" text-anchor="middle" fill="currentColor">
            {round()?.score}
          </text>
        </svg>
        <div class="grid gap-1">
          <For each={p.rounds}>
            {(n, i) => (
              <Button
                size="sm"
                variant="ghost"
                type="button"
                class="aria-pressed:bg-secondary aria-pressed:text-foreground"
                aria-pressed={i() === active() ? "true" : "false"}
                onClick={() => pick(i())}
              >
                {n.score >= p.target ? "✓ " : ""}
                {n.label} · {n.score}
              </Button>
            )}
          </For>
        </div>
      </div>
      <Show when={round()}>
        {(n) => (
          <div class="grid gap-2">
            <p>{n().critique}</p>
            <p class="rounded-lg bg-muted p-2">{n().revision}</p>
          </div>
        )}
      </Show>
    </section>
  );
}
