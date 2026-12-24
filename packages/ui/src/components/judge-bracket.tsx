import { cn } from "../lib/utils";
import { Button } from "./button";
import { createMemo, For, Show } from "solid-js";

export interface BracketEntry {
  id: string;
  label: string;
  meta?: string;
  answer: string;
}

export interface BracketMatch {
  id: string;
  round: number;
  slot: number;
  aId: string;
  bId: string;
  winnerId: string;
  scoreA?: string;
  scoreB?: string;
  reason: string;
  criteria?: readonly string[];
}

export interface JudgeBracketLabels {
  title: string;
  bracketAriaLabel: string;
  roundNames: readonly string[];
  champion: string;
  winner: string;
  eliminated: string;
  whyHeading: string;
  openMatchHint: string;
  closeDetail: string;
  emptyBracket: string;
}

export interface JudgeBracketProps {
  /** Classes for the root element. */
  class?: string;
  entries: readonly BracketEntry[];
  matches: readonly BracketMatch[];
  selectedMatchId: string | null;
  labels: JudgeBracketLabels;
  onSelectMatch: (matchId: string | null) => void;
}

export function JudgeBracket(props: JudgeBracketProps) {
  const entryMap = createMemo(() => new Map(props.entries.map((e) => [e.id, e])));

  const rounds = createMemo(() => {
    const byRound = new Map<number, BracketMatch[]>();
    for (const m of props.matches) {
      const bucket = byRound.get(m.round) ?? [];
      bucket.push(m);
      byRound.set(m.round, bucket);
    }
    const keys = [...byRound.keys()].sort((a, b) => a - b);
    return keys.map((round, idx) => {
      const sorted = [...(byRound.get(round) ?? [])].sort((a, b) => a.slot - b.slot);
      const groups: BracketMatch[][] = [];
      if (idx < keys.length - 1) {
        for (let i = 0; i < sorted.length; i += 2) {
          const second = sorted[i + 1];
          groups.push(second ? [sorted[i]!, second] : [sorted[i]!]);
        }
      } else {
        for (const m of sorted) groups.push([m]);
      }
      return { round, name: props.labels.roundNames[idx] ?? String(round + 1), groups };
    });
  });

  const champion = createMemo(() => {
    const list = rounds();
    const lastGroup = list[list.length - 1]?.groups[0];
    const finalMatch = lastGroup?.[0];
    return finalMatch ? entryMap().get(finalMatch.winnerId) : undefined;
  });

  const selectedMatch = createMemo(
    () => props.matches.find((m) => m.id === props.selectedMatchId) ?? null,
  );

  const renderMatch = (m: BracketMatch) => {
    const isSelected = () => props.selectedMatchId === m.id;
    const rows = [
      { id: m.aId, score: m.scoreA },
      { id: m.bId, score: m.scoreB },
    ];
    return (
      <Button
        size="sm"
        variant="outline"
        type="button"
        aria-pressed={isSelected() ? "true" : "false"}
        onClick={() => props.onSelectMatch(isSelected() ? null : m.id)}
        class={`block h-auto w-48 whitespace-normal p-0 text-left rounded-lg border border-border overflow-hidden outline-none focus-key:underline transition-colors motion-reduce:transition-none ${isSelected() ? "bg-muted" : "bg-card hover:bg-muted"}`}
      >
        <div class="flex">
          <div
            aria-hidden="true"
            class={`w-1 shrink-0 ${isSelected() ? "bg-primary" : "bg-muted"}`}
          />
          <div class="flex-1 min-w-0 divide-y divide-border">
            <For each={rows}>
              {(row) => {
                const won = m.winnerId === row.id;
                const entry = () => entryMap().get(row.id);
                return (
                  <div
                    class={`flex items-center justify-between gap-2 px-2.5 py-1.5 text-ui-sm ${won ? "text-foreground font-medium" : "text-muted-foreground"}`}
                  >
                    <span class="flex items-center gap-1.5 min-w-0">
                      <span aria-hidden="true" class={won ? "text-foreground" : "opacity-30"}>
                        {won ? "✓" : "·"}
                      </span>
                      <span class="truncate">{entry()?.label ?? row.id}</span>
                    </span>
                    <Show when={row.score}>
                      {(score) => <span class="tabular-nums text-ui-sm shrink-0">{score()}</span>}
                    </Show>
                  </div>
                );
              }}
            </For>
          </div>
        </div>
      </Button>
    );
  };

  return (
    <section
      data-slot="judge-bracket"
      data-visualization=""
      class={cn(
        "rounded-xl border border-border/60 bg-card shadow-sm p-4 text-foreground space-y-4",
        props.class,
      )}
    >
      <div class="flex flex-wrap items-center justify-between gap-2">
        <div class="space-y-0.5">
          <h2 class="text-ui font-medium text-foreground">{props.labels.title}</h2>
          <p class="text-ui-sm text-muted-foreground">{props.labels.openMatchHint}</p>
        </div>
        <Show when={champion()}>
          {(win) => (
            <div class="rounded-lg border border-border bg-muted px-2.5 py-1 text-ui-sm flex items-center gap-1.5">
              <span aria-hidden="true" class="text-foreground">
                ★
              </span>
              <span class="text-muted-foreground">{props.labels.champion}:</span>
              <span class="font-medium text-foreground">{win().label}</span>
            </div>
          )}
        </Show>
      </div>

      <Show
        when={rounds().length > 0}
        fallback={
          <p class="rounded-lg border border-border bg-muted px-3 py-4 text-center text-ui-sm text-muted-foreground">
            {props.labels.emptyBracket}
          </p>
        }
      >
        <div class="overflow-x-auto pb-1" role="region" aria-label={props.labels.bracketAriaLabel}>
          <div class="inline-flex items-stretch gap-2 min-w-full">
            <For each={rounds()}>
              {(round) => (
                <div class="flex flex-col gap-2 shrink-0">
                  <div class="text-ui-sm font-medium text-muted-foreground px-1">{round.name}</div>
                  <div class="flex-1 flex flex-col justify-around gap-3">
                    <For each={round.groups}>
                      {(group) => (
                        <div class="flex items-stretch">
                          <div
                            class={
                              group.length === 2 ? "grid grid-rows-2 gap-3" : "flex items-center"
                            }
                          >
                            <For each={group}>
                              {(match) => <div class="flex items-center">{renderMatch(match)}</div>}
                            </For>
                          </div>
                          <Show when={group.length === 2}>
                            <svg
                              viewBox="0 0 20 100"
                              preserveAspectRatio="none"
                              class="w-5 shrink-0 text-muted-foreground opacity-50"
                              aria-hidden="true"
                            >
                              <path
                                d="M 0 25 H 10 V 75 H 0 M 10 50 H 20"
                                fill="none"
                                stroke="currentColor"
                                stroke-width="1.5"
                                vector-effect="non-scaling-stroke"
                              />
                            </svg>
                          </Show>
                        </div>
                      )}
                    </For>
                  </div>
                </div>
              )}
            </For>
          </div>
        </div>
      </Show>

      <Show when={selectedMatch()}>
        {(match) => {
          const pair = () => [
            { id: match().aId, score: match().scoreA },
            { id: match().bId, score: match().scoreB },
          ];
          return (
            <div class="rounded-lg border border-border bg-muted p-3 space-y-3">
              <div class="flex items-start justify-between gap-3">
                <div class="space-y-1 min-w-0">
                  <div class="text-ui-sm font-medium text-foreground">
                    {props.labels.whyHeading}
                  </div>
                  <p class="text-ui-sm text-muted-foreground">{match().reason}</p>
                  <Show when={match().criteria && match().criteria!.length > 0}>
                    <div class="flex flex-wrap gap-1.5 pt-1">
                      <For each={match().criteria ?? []}>
                        {(tag) => (
                          <span class="rounded-lg border border-border bg-card px-2 py-0.5 text-ui-sm text-muted-foreground">
                            {tag}
                          </span>
                        )}
                      </For>
                    </div>
                  </Show>
                </div>
                <Button
                  size="sm"
                  variant="outline"
                  type="button"
                  onClick={() => props.onSelectMatch(null)}
                  class="shrink-0"
                >
                  {props.labels.closeDetail}
                </Button>
              </div>
              <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
                <For each={pair()}>
                  {(side) => {
                    const entry = () => entryMap().get(side.id);
                    const won = () => match().winnerId === side.id;
                    return (
                      <article class="rounded-lg border border-border bg-card p-3 space-y-2 flex flex-col">
                        <div class="flex items-center justify-between gap-2">
                          <div class="min-w-0">
                            <div class="text-ui-sm font-medium text-foreground truncate">
                              {entry()?.label ?? side.id}
                            </div>
                            <Show when={entry()?.meta}>
                              {(meta) => (
                                <div class="text-ui-sm text-muted-foreground truncate">
                                  {meta()}
                                </div>
                              )}
                            </Show>
                          </div>
                          <div class="flex items-center gap-2 shrink-0 text-ui-sm">
                            <Show when={side.score}>
                              {(s) => <span class="tabular-nums text-muted-foreground">{s()}</span>}
                            </Show>
                            <span
                              class={`rounded-lg border border-border px-2 py-0.5 font-medium ${won() ? "text-foreground bg-muted" : "text-muted-foreground bg-muted"}`}
                            >
                              {won() ? `✓ ${props.labels.winner}` : props.labels.eliminated}
                            </span>
                          </div>
                        </div>
                        <p class="text-ui-sm text-foreground whitespace-pre-wrap leading-relaxed">
                          {entry()?.answer ?? ""}
                        </p>
                      </article>
                    );
                  }}
                </For>
              </div>
            </div>
          );
        }}
      </Show>
    </section>
  );
}
