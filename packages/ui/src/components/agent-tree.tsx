import { cn } from "../lib/utils";
import { Button } from "./button";
import { Show, createSignal, createMemo } from "solid-js";
import { NetworkDiagram, type DiagramNode, type DiagramEdge } from "../lib/network-diagram";

export type AgentTreeProps = {
  /** Classes for the root element. */
  class?: string;
  title: string;
  items: readonly {
    id: string;
    parent?: string;
    label: string;
    cost: number;
    status: string;
    duration: string;
  }[];
  format: (sum: number) => string;
  fold: string;
  expand: string;
};
export function AgentTree(p: AgentTreeProps) {
  const [hidden, set] = createSignal<string[]>([]);
  function descendants(id: string) {
    const found = new Set([id]);
    for (const ref of found) for (const n of p.items) if (n.parent === ref) found.add(n.id);
    return found;
  }
  const visible = createMemo(() => {
    const removed = new Set<string>();
    for (const id of hidden()) for (const ref of descendants(id)) if (ref !== id) removed.add(ref);
    return p.items
      .filter((n) => !removed.has(n.id))
      .map((n) => {
        const ids = descendants(n.id);
        return {
          ...n,
          status:
            n.status +
            " · " +
            p.format(p.items.reduce((sum, x) => sum + (ids.has(x.id) ? x.cost : 0), 0)),
          detail: n.duration,
        };
      });
  });
  return (
    <div data-slot="agent-tree" class={cn("grid min-w-0 gap-2 text-ui-sm", p.class)}>
      <NetworkDiagram
        title={p.title}
        layout="vertical"
        nodes={visible()}
        edges={visible().flatMap((n) => (n.parent ? [{ from: n.parent, to: n.id }] : []))}
        renderDetail={(n) => (
          <Show when={descendants(n.id).size > 1}>
            <Button
              size="sm"
              variant="ghost"
              type="button"
              onClick={() =>
                set((list) =>
                  list.includes(n.id) ? list.filter((v) => v !== n.id) : [...list, n.id],
                )
              }
            >
              {hidden().includes(n.id) ? p.expand : p.fold}
            </Button>
          </Show>
        )}
      />
    </div>
  );
}
