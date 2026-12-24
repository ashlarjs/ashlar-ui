import { cn } from "../lib/utils";
import { Button } from "./button";
import { NativeCollapsible } from "./collapsible";
import { ChevronDownIcon } from "../icons";
import { For, createSignal, createMemo } from "solid-js";

export type AgentConsensusProps = {
  /** Classes for the root element. */
  class?: string;
  title: string;
  rounds: readonly { label: string; votes: { name: string; choice: string; why: string }[] }[];
};
export function AgentConsensus(p: AgentConsensusProps) {
  const [chosen, pick] = createSignal(0);
  const choices = createMemo(() => [
    ...new Set(p.rounds.flatMap((n) => n.votes.map((v) => v.choice))),
  ]);
  const agents = createMemo(() => [
    ...new Set(p.rounds.flatMap((n) => n.votes.map((v) => v.name))),
  ]);
  const x = (i: number) => 25 + (350 * i) / Math.max(1, p.rounds.length - 1);
  const y = (choice: string) =>
    20 + (100 * choices().indexOf(choice)) / Math.max(1, choices().length - 1);
  const round = () => p.rounds[chosen()];
  return (
    <section
      data-visualization=""
      data-slot="agent-consensus"
      aria-label={p.title}
      class={cn(
        "grid min-w-0 gap-3 rounded-xl border border-border/60 bg-card p-4 text-ui-sm text-foreground shadow-sm [overflow-wrap:anywhere]",
        p.class,
      )}
    >
      <strong class="text-ui font-medium">{p.title}</strong>
      <svg viewBox="0 0 400 140" class="w-full" aria-hidden="true">
        <For each={agents()}>
          {(name, j) => (
            <polyline
              points={p.rounds
                .flatMap((r, i) =>
                  r.votes
                    .filter((v) => v.name === name)
                    .map((v) => x(i) + "," + (y(v.choice) + (j() % 10))),
                )
                .join(" ")}
              fill="none"
              stroke={"var(--chart-" + ((j() % 5) + 1) + ")"}
              stroke-width="2"
            />
          )}
        </For>
        <line
          x1={x(chosen())}
          x2={x(chosen())}
          y1="0"
          y2="140"
          stroke="currentColor"
          stroke-dasharray="3 4"
        />
      </svg>
      <div class="flex flex-wrap gap-1">
        <For each={p.rounds}>
          {(n, i) => (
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
          )}
        </For>
      </div>
      <For each={choices()}>
        {(choice) => (
          <div>
            <strong>
              {choice} · {round()?.votes.filter((v) => v.choice === choice).length ?? 0}
            </strong>
            <For each={round()?.votes.filter((v) => v.choice === choice)}>
              {(v) => (
                <NativeCollapsible
                  triggerClass="h-auto min-h-8 w-full justify-between text-start text-ui-sm font-normal cursor-pointer py-1 gap-2"
                  trigger={
                    <>
                      <span class="min-w-0 flex-1">{v.name}</span>
                      <ChevronDownIcon class="size-3.5 shrink-0 text-muted-foreground motion-safe:transition-transform group-open/disclosure:rotate-180" />
                    </>
                  }
                >
                  {v.why}
                </NativeCollapsible>
              )}
            </For>
          </div>
        )}
      </For>
    </section>
  );
}
