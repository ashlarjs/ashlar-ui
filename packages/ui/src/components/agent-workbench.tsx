import { NetworkDiagram, type DiagramNode, type DiagramEdge } from "../lib/network-diagram";

export type AgentWorkbenchProps = {
  title: string;
  request: DiagramNode;
  worker: DiagramNode;
  tools: readonly DiagramNode[];
  files: readonly DiagramNode[];
};
export function AgentWorkbench(p: AgentWorkbenchProps) {
  const resources = () => [...p.files, ...p.tools];
  return (
    <div data-slot="agent-workbench" class="grid min-w-0 gap-2 text-ui-sm">
      <NetworkDiagram
        title={p.title}
        layout="columns"
        nodes={[p.request, p.worker, ...resources()]}
        edges={[
          { from: p.request.id, to: p.worker.id },
          ...resources().map((n) => ({ from: p.worker.id, to: n.id, active: n.active })),
        ]}
      />
    </div>
  );
}
