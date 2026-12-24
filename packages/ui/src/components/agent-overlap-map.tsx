import { cn } from "../lib/utils";
import { NetworkDiagram, type DiagramNode, type DiagramEdge } from "../lib/network-diagram";

export type AgentOverlapMapProps = {
  /** Classes for the root element. */
  class?: string;
  title: string;
  agents: readonly DiagramNode[];
  conflicts: readonly {
    id: string;
    label: string;
    owners: readonly string[];
    priority: number;
    detail: string;
  }[];
};
export function AgentOverlapMap(p: AgentOverlapMapProps) {
  const issues = () => [...p.conflicts].sort((a, b) => b.priority - a.priority);
  return (
    <div data-slot="agent-overlap-map" class={cn("grid min-w-0 gap-2 text-ui-sm", p.class)}>
      <NetworkDiagram
        title={p.title}
        layout="columns"
        nodes={[
          ...p.agents.map((a) => ({ ...a, level: 0 })),
          ...issues().map((c) => ({ ...c, level: 1, warning: true, status: String(c.priority) })),
        ]}
        edges={issues().flatMap((c) => c.owners.map((from) => ({ from, to: c.id, warning: true })))}
      />
    </div>
  );
}
