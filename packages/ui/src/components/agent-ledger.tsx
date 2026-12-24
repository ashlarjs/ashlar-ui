import { cn } from "../lib/utils";
import { Button } from "./button";
import { Show, For, createSignal, createMemo } from "solid-js";

export type AgentLedgerProps = {
  /** Classes for the root element. */
  class?: string;
  title: string;
  changes: readonly {
    id: string;
    label: string;
    requires: readonly string[];
    locked?: boolean;
    detail: string;
  }[];
  undo: string;
  blocked: string;
  onUndo: (id: string) => void;
};
export function AgentLedger(p: AgentLedgerProps) {
  const [id, pick] = createSignal<string>();
  const affected = createMemo(() => {
    const targets = new Set([id()]);
    for (const n of targets)
      for (const v of p.changes) if (n && v.requires.includes(n)) targets.add(v.id);
    return targets;
  });
  const dependent = (id: string) => p.changes.some((v) => v.requires.includes(id));
  return (
    <section
      data-visualization=""
      data-slot="agent-ledger"
      aria-label={p.title}
      class={cn(
        "grid min-w-0 gap-3 rounded-xl border border-border/60 bg-card p-4 text-ui-sm text-foreground shadow-sm [overflow-wrap:anywhere]",
        p.class,
      )}
    >
      <strong class="text-ui font-medium">{p.title}</strong>
      <For each={p.changes}>
        {(n) => (
          <div
            class="grid gap-1 rounded-lg p-2 data-[affected=true]:bg-warning-subtle"
            data-affected={affected().has(n.id)}
            onPointerEnter={() => pick(n.id)}
          >
            <div class="flex flex-wrap justify-between gap-1">
              <Button
                size="sm"
                variant="ghost"
                type="button"
                class="aria-pressed:bg-secondary aria-pressed:text-foreground"
                onFocus={() => pick(n.id)}
                onClick={() => pick(n.id)}
              >
                {n.label}
              </Button>
              <Button
                size="sm"
                variant="ghost"
                type="button"
                class="aria-pressed:bg-secondary aria-pressed:text-foreground"
                disabled={n.locked || dependent(n.id)}
                onClick={() => p.onUndo(n.id)}
              >
                {n.locked || dependent(n.id) ? p.blocked : p.undo}
              </Button>
            </div>
            <Show when={id() === n.id}>
              <p>{n.detail}</p>
              <For each={p.changes.filter((v) => v.id !== n.id && affected().has(v.id))}>
                {(v) => <p>↳ {v.label}</p>}
              </For>
            </Show>
          </div>
        )}
      </For>
    </section>
  );
}
