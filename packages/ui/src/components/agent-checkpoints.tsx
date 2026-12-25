import { cn } from "../lib/utils";
import { Show } from "solid-js";
import { Button } from "./button";
import { NetworkDiagram, type DiagramNode, type DiagramEdge } from "../lib/network-diagram";

export type AgentCheckpointsProps = {
  /** Classes for the root element. */
  class?: string;
  title: string;
  steps: readonly (DiagramNode & { parents: readonly string[]; previous?: boolean })[];
  /** Without it, the steps are read only. */
  onRewind?: (id: string) => void;
  rewind?: string;
};
export function AgentCheckpoints(p: AgentCheckpointsProps) {
  return (
    <div data-slot="agent-checkpoints" class={cn("grid min-w-0 gap-2 text-ui-sm", p.class)}>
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
        renderDetail={(n) => (
          <Show when={p.onRewind}>
            <Button size="sm" variant="ghost" type="button" onClick={() => p.onRewind?.(n.id)}>
              {p.rewind}
            </Button>
          </Show>
        )}
      />
    </div>
  );
}
