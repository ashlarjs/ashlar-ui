import { cn } from "../lib/utils";
import { NetworkDiagram, type DiagramNode, type DiagramEdge } from "../lib/network-diagram";

export type AgentBranchesProps = {
  /** Classes for the root element. */
  class?: string;
  title: string;
  steps: readonly (DiagramNode & { parents: readonly string[]; previous?: boolean })[];
};
export function AgentBranches(p: AgentBranchesProps) {
  return (
    <div data-slot="agent-branches" class={cn("grid min-w-0 gap-2 text-ui-sm", p.class)}>
      <NetworkDiagram
        title={p.title}
        layout="rail"
        nodes={p.steps}
        edges={p.steps.flatMap((n) =>
          n.parents.map((from) => ({
            from,
            to: n.id,
            muted: n.previous,
            active: n.active,
            track: n.lane,
          })),
        )}
      />
    </div>
  );
}
