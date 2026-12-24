import { cn } from "../lib/utils";
import { NetworkDiagram, type DiagramNode, type DiagramEdge } from "../lib/network-diagram";

export type AgentCrewProps = {
  /** Classes for the root element. */
  class?: string;
  title: string;
  crew: readonly {
    id: string;
    label: string;
    lead?: string;
    task: string;
    tools: readonly string[];
    context: string;
    running?: boolean;
  }[];
};
export function AgentCrew(p: AgentCrewProps) {
  return (
    <div data-slot="agent-crew" class={cn("grid min-w-0 gap-2 text-ui-sm", p.class)}>
      <NetworkDiagram
        title={p.title}
        layout="vertical"
        nodes={p.crew.map((w) => ({
          ...w,
          status: w.task,
          active: w.running,
          detail: [w.context, ...w.tools].join(" · "),
        }))}
        edges={p.crew.flatMap((w) =>
          w.lead ? [{ from: w.lead, to: w.id, active: w.running }] : [],
        )}
      />
    </div>
  );
}
