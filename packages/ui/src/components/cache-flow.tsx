import { cn } from "../lib/utils";
import { NetworkDiagram, type DiagramNode, type DiagramEdge } from "../lib/network-diagram";

export type CacheFlowProps = {
  /** Classes for the root element. */
  class?: string;
  title: string;
  sources: readonly { id: string; label: string; hits: number; misses: number }[];
  cacheLabel: string;
  hitLabel: string;
  missLabel: string;
};
export function CacheFlow(p: CacheFlowProps) {
  const hits = () => p.sources.reduce((n, s) => n + s.hits, 0),
    misses = () => p.sources.reduce((n, s) => n + s.misses, 0);
  const percent = () =>
    hits() + misses() ? Math.round((hits() * 100) / (hits() + misses())) + "%" : "—";
  return (
    <div data-slot="cache-flow" class={cn("grid min-w-0 gap-2 text-ui-sm", p.class)}>
      <NetworkDiagram
        title={p.title}
        layout="columns"
        nodes={[
          ...p.sources,
          { id: "@cache", label: p.cacheLabel, status: percent() },
          { id: "@hit", label: p.hitLabel, status: String(hits()) },
          { id: "@miss", label: p.missLabel, status: String(misses()) },
        ]}
        edges={[
          ...p.sources.map((n) => ({ from: n.id, to: "@cache", weight: n.hits + n.misses })),
          { from: "@cache", to: "@hit", weight: hits(), track: 0 },
          { from: "@cache", to: "@miss", weight: misses(), track: 1 },
        ]}
      />
    </div>
  );
}
