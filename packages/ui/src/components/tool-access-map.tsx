import { cn } from "../lib/utils";
import { Button } from "./button";
import { For } from "solid-js";
import { NetworkDiagram, type DiagramNode, type DiagramEdge } from "../lib/network-diagram";

export type ToolAccessMapProps = {
  /** Classes for the root element. */
  class?: string;
  title: string;
  agent: DiagramNode;
  items: readonly (DiagramNode & { calls: readonly { id: string; label: string }[] })[];
  replay: (id: string) => void;
  replayLabel: string;
};
export function ToolAccessMap(p: ToolAccessMapProps) {
  return (
    <div data-slot="tool-access-map" class={cn("grid min-w-0 gap-2 text-ui-sm", p.class)}>
      <NetworkDiagram
        title={p.title}
        layout="radial"
        nodes={[p.agent, ...p.items]}
        edges={p.items.map((t) => ({
          from: p.agent.id,
          to: t.id,
          active: t.active,
          warning: t.warning,
          muted: !t.active,
        }))}
        renderDetail={(n) => (
          <For each={p.items.find((i) => i.id === n.id)?.calls}>
            {(c) => (
              <Button size="sm" variant="ghost" type="button" onClick={() => p.replay(c.id)}>
                {p.replayLabel} · {c.label}
              </Button>
            )}
          </For>
        )}
      />
    </div>
  );
}
