import { cn } from "../lib/utils";
import { createMemo } from "solid-js";
import { NetworkDiagram, type DiagramNode, type DiagramEdge } from "../lib/network-diagram";

export type AgentStateMachineProps = {
  /** Classes for the root element. */
  class?: string;
  title: string;
  states: readonly DiagramNode[];
  history: readonly string[];
};
export function AgentStateMachine(p: AgentStateMachineProps) {
  const transitions = createMemo(() => {
    const edges: DiagramEdge[] = [];
    p.history.slice(1).forEach((to, i) => {
      const from = p.history[i],
        exists = edges.find((e) => e.from === from && e.to === to);
      if (exists) exists.label = String(Number(exists.label) + 1);
      else edges.push({ from, to, label: "1" });
    });
    return edges;
  });
  return (
    <div data-slot="agent-state-machine" class={cn("grid min-w-0 gap-2 text-ui-sm", p.class)}>
      <NetworkDiagram
        title={p.title}
        layout="columns"
        nodes={p.states.map((n) => ({ ...n, active: n.id === p.history.at(-1) }))}
        edges={transitions()}
      />
    </div>
  );
}
