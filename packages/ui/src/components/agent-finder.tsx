import { cn } from "../lib/utils";
import { Button } from "./button";
import { Show, For, createSignal } from "solid-js";

export type AgentFinderProps = {
  /** Classes for the root element. */
  class?: string;
  title: string;
  nodes: readonly { id: string; parent?: string; name: string; input?: string; output?: string }[];
  home: string;
  inputLabel: string;
  outputLabel: string;
};
export function AgentFinder(p: AgentFinderProps) {
  const [path, set] = createSignal<string[]>([]);
  const current = () => p.nodes.find((v) => v.id === path().at(-1));
  const folder = () => (current()?.input != null ? current()?.parent : current()?.id);
  const visible = () => p.nodes.filter((v) => v.parent === folder());
  const choose = (id: string) =>
    set((v) => [...(current()?.input == null ? v : v.slice(0, -1)), id]);
  return (
    <section
      data-visualization=""
      data-slot="agent-finder"
      aria-label={p.title}
      class={cn(
        "grid min-w-0 gap-3 rounded-xl border border-border/60 bg-card p-4 text-ui-sm text-foreground shadow-sm [overflow-wrap:anywhere]",
        p.class,
      )}
    >
      <strong class="text-ui font-medium">{p.title}</strong>
      <div
        class="flex flex-wrap items-center"
        onKeyDown={(e) => {
          if (e.key === "Escape" && path().length) {
            e.stopPropagation();
            set((v) => v.slice(0, -1));
          }
        }}
      >
        <Button
          size="sm"
          variant="ghost"
          type="button"
          class="aria-pressed:bg-secondary aria-pressed:text-foreground"
          onClick={() => set([])}
        >
          {p.home}
        </Button>
        <For each={path()}>
          {(id, i) => (
            <span>
              {" "}
              /{" "}
              <Button
                size="sm"
                variant="ghost"
                type="button"
                class="aria-pressed:bg-secondary aria-pressed:text-foreground"
                onClick={() => set((v) => v.slice(0, i() + 1))}
              >
                {p.nodes.find((n) => n.id === id)?.name}
              </Button>
            </span>
          )}
        </For>
      </div>
      <div class="grid gap-3 sm:grid-cols-2">
        <div class="grid content-start gap-1">
          <For each={visible()}>
            {(n) => (
              <Button
                size="sm"
                variant="ghost"
                type="button"
                class="aria-pressed:bg-secondary aria-pressed:text-foreground"
                aria-pressed={current()?.id === n.id ? "true" : "false"}
                onClick={() => choose(n.id)}
              >
                {n.input == null ? "▸ " : "› "}
                {n.name}
              </Button>
            )}
          </For>
        </div>
        <Show when={current()?.input != null}>
          <div class="grid min-w-0 gap-2 rounded-lg bg-muted p-3">
            <strong>{p.inputLabel}</strong>
            <pre class="whitespace-pre-wrap">{current()?.input}</pre>
            <strong>{p.outputLabel}</strong>
            <pre class="whitespace-pre-wrap">{current()?.output}</pre>
          </div>
        </Show>
      </div>
    </section>
  );
}
