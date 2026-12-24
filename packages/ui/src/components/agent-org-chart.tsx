import { cn } from "../lib/utils";
import { createSignal, createMemo } from "solid-js";
import { NetworkDiagram, type DiagramNode, type DiagramEdge } from "../lib/network-diagram";

export type AgentOrgChartProps = {
  /** Classes for the root element. */
  class?: string;
  title: string;
  members: readonly { id: string; label: string; owner?: string; role: string; detail?: string }[];
};
export function AgentOrgChart(p: AgentOrgChartProps) {
  const [who, pick] = createSignal("");
  const path = createMemo(() => {
    const ids = new Set<string>();
    let next: string | undefined = who();
    while (next && !ids.has(next)) {
      ids.add(next);
      next = p.members.find((n) => n.id === next)?.owner;
    }
    return ids;
  });
  return (
    <div data-slot="agent-org-chart" class={cn("grid min-w-0 gap-2 text-ui-sm", p.class)}>
      <NetworkDiagram
        title={p.title}
        layout="vertical"
        nodes={p.members.map((n) => ({ ...n, status: n.role, active: path().has(n.id) }))}
        edges={p.members.flatMap((n) =>
          n.owner ? [{ from: n.owner, to: n.id, active: path().has(n.id) }] : [],
        )}
        onSelect={(n) => pick(n.id)}
      />
    </div>
  );
}
