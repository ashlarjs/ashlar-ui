import { cn } from "../lib/utils";
import { Button } from "./button";
import { Show, For, createSignal, createMemo } from "solid-js";

export type AgentCursorsProps = {
  /** Classes for the root element. */
  class?: string;
  title: string;
  text: string;
  cursors: readonly { id: string; name: string; offset: number; suggestion: string }[];
  onInspect?: (id: string) => void;
};
export function AgentCursors(p: AgentCursorsProps) {
  const [active, pick] = createSignal<string>();
  const cursors = createMemo(() =>
    p.cursors
      .filter((c) => Number.isInteger(c.offset) && c.offset >= 0 && c.offset <= p.text.length)
      .sort((a, b) => a.offset - b.offset),
  );
  const selected = () => cursors().find((c) => c.id === active());
  return (
    <section
      data-visualization=""
      data-slot="agent-cursors"
      aria-label={p.title}
      class={cn(
        "grid min-w-0 gap-3 rounded-xl border border-border/60 bg-card p-4 text-ui-sm text-foreground shadow-sm [overflow-wrap:anywhere]",
        p.class,
      )}
    >
      <strong class="text-ui font-medium">{p.title}</strong>
      <div class="whitespace-pre-wrap leading-9">
        <For each={cursors()}>
          {(c, i) => (
            <>
              {p.text.slice(cursors()[i() - 1]?.offset ?? 0, c.offset)}
              <Button
                size="sm"
                variant="ghost"
                type="button"
                class="aria-pressed:bg-secondary aria-pressed:text-foreground"
                style={{ "border-inline-start": "2px solid var(--chart-" + ((i() % 5) + 1) + ")" }}
                aria-pressed={c.id === active() ? "true" : "false"}
                onClick={() => {
                  pick(c.id);
                  p.onInspect?.(c.id);
                }}
              >
                {c.name}
              </Button>
              <Show when={c.id === active()}>
                <ins class="bg-success-subtle text-success-text">{c.suggestion}</ins>
              </Show>
            </>
          )}
        </For>
        {p.text.slice(cursors().at(-1)?.offset ?? 0)}
      </div>
      <Show when={selected()}>
        {(v) => (
          <p role="status">
            {v().name} · {v().suggestion}
          </p>
        )}
      </Show>
    </section>
  );
}
