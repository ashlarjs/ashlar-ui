import { cn } from "../lib/utils";
import { NetworkDiagram, type DiagramNode, type DiagramEdge } from "../lib/network-diagram";

export type AgentMetroMapProps = {
  /** Classes for the root element. */
  class?: string;
  title: string;
  stops: readonly DiagramNode[];
  routes: readonly { label: string; stops: readonly string[]; current?: string }[];
};
export function AgentMetroMap(p: AgentMetroMapProps) {
  return (
    <div data-slot="agent-metro-map" class={cn("grid min-w-0 gap-2 text-ui-sm", p.class)}>
      <NetworkDiagram
        title={p.title}
        layout="rail"
        nodes={p.stops.map((n) => ({
          ...n,
          active: p.routes.some((r) => r.current === n.id),
          status: p.routes
            .filter((r) => r.stops.includes(n.id))
            .map((r) => r.label)
            .join(" · "),
        }))}
        edges={p.routes.flatMap((r, track) =>
          r.stops
            .slice(1)
            .map((to, i) => ({ from: r.stops[i], to, track, active: to === r.current })),
        )}
      />
    </div>
  );
}
