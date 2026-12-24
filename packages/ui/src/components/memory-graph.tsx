import { cn } from "../lib/utils";
import { NetworkDiagram, type DiagramNode, type DiagramEdge } from "../lib/network-diagram";

export type MemoryGraphProps = {
  /** Classes for the root element. */
  class?: string;
  title: string;
  agent: DiagramNode;
  items: readonly (DiagramNode & {})[];
  links?: readonly DiagramEdge[];
};
export function MemoryGraph(p: MemoryGraphProps) {
  return (
    <div data-slot="memory-graph" class={cn("grid min-w-0 gap-2 text-ui-sm", p.class)}>
      <NetworkDiagram
        title={p.title}
        layout="radial"
        nodes={[p.agent, ...p.items]}
        edges={
          p.links ??
          p.items.map((t) => ({
            from: p.agent.id,
            to: t.id,
            active: t.active,
            warning: t.warning,
            muted: !t.active,
          }))
        }
      />
    </div>
  );
}
