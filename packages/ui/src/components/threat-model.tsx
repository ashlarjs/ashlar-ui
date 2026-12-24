import { cn } from "../lib/utils";
import { For } from "solid-js";
import { NetworkDiagram, type DiagramNode, type DiagramEdge } from "../lib/network-diagram";

export type ThreatModelProps = {
  /** Classes for the root element. */
  class?: string;
  title: string;
  systems: readonly (DiagramNode & { zone: string })[];
  flows: readonly (DiagramEdge & { personal: boolean; redacted: boolean; fix?: string })[];
};
export function ThreatModel(p: ThreatModelProps) {
  const zones = () => new Map(p.systems.map((n) => [n.id, n.zone]));
  const flagged = (e: ThreatModelProps["flows"][number]) =>
    e.personal && !e.redacted && zones().get(e.from) !== zones().get(e.to);
  return (
    <div data-slot="threat-model" class={cn("grid min-w-0 gap-2 text-ui-sm", p.class)}>
      <NetworkDiagram
        title={p.title}
        layout="columns"
        nodes={p.systems.map((n) => ({
          ...n,
          status: n.zone,
          warning: p.flows.some((e) => e.to === n.id && flagged(e)),
        }))}
        edges={p.flows.map((e) => ({ ...e, warning: flagged(e) }))}
      />
      <For each={p.flows.filter(flagged)}>
        {(e) => (
          <p class="text-destructive-text">
            {e.label} · {e.fix}
          </p>
        )}
      </For>
    </div>
  );
}
