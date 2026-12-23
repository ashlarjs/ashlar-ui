import { NetworkDiagram, type DiagramNode, type DiagramEdge } from "../lib/network-diagram";

export type TokenFlowProps = {
  title: string;
  nodes: readonly DiagramNode[];
  flows: readonly { from: string; to: string; tokens: number; cost: number }[];
  format: (tokens: number, cost: number) => string;
};
export function TokenFlow(p: TokenFlowProps) {
  const total = (id: string) => {
    const inbound = p.flows.filter((e) => e.to === id);
    const parts = inbound.length ? inbound : p.flows.filter((e) => e.from === id);
    return p.format(
      parts.reduce((n, e) => n + e.tokens, 0),
      parts.reduce((n, e) => n + e.cost, 0),
    );
  };
  return (
    <div data-slot="token-flow" class="grid min-w-0 gap-2 text-ui-sm">
      <NetworkDiagram
        title={p.title}
        layout="columns"
        nodes={p.nodes.map((n) => ({ ...n, status: total(n.id) }))}
        edges={p.flows.map((e, i) => ({ ...e, weight: e.tokens, track: i }))}
      />
    </div>
  );
}
