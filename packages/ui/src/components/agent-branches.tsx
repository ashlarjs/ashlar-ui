import { NetworkDiagram, type DiagramNode, type DiagramEdge } from "../lib/network-diagram";

export type AgentBranchesProps = {
  title: string;
  steps: readonly (DiagramNode & { parents: readonly string[]; previous?: boolean })[];
};
export function AgentBranches(p: AgentBranchesProps) {
  return (
    <div data-slot="agent-branches" class="grid min-w-0 gap-2 text-ui-sm">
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
