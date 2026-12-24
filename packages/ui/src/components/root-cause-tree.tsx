import { cn } from "../lib/utils";
import { createMemo } from "solid-js";
import { NetworkDiagram, type DiagramNode, type DiagramEdge } from "../lib/network-diagram";

export type RootCauseTreeProps = {
  /** Classes for the root element. */
  class?: string;
  title: string;
  causes: readonly (DiagramNode & {
    parent?: string;
    result: "confirmed" | "dismissed" | "open";
  })[];
};
export function RootCauseTree(p: RootCauseTreeProps) {
  const chain = createMemo(() => {
    const found = new Set(p.causes.filter((n) => n.result === "confirmed").map((n) => n.id));
    for (const id of found) {
      const parent = p.causes.find((n) => n.id === id)?.parent;
      if (parent) found.add(parent);
    }
    return found;
  });
  return (
    <div data-slot="root-cause-tree" class={cn("grid min-w-0 gap-2 text-ui-sm", p.class)}>
      <NetworkDiagram
        title={p.title}
        layout="vertical"
        nodes={p.causes.map((n) => ({ ...n, warning: chain().has(n.id) }))}
        edges={p.causes.flatMap((n) =>
          n.parent
            ? [
                {
                  from: n.parent,
                  to: n.id,
                  warning: chain().has(n.id),
                  muted: n.result === "dismissed",
                },
              ]
            : [],
        )}
      />
    </div>
  );
}
