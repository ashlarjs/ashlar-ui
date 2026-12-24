import { cn } from "../lib/utils";
import { SegmentedControl } from "./segmented-control";
import { createSignal } from "solid-js";
import { NetworkDiagram, type DiagramNode, type DiagramEdge } from "../lib/network-diagram";

export type ModelRouterProps = {
  /** Classes for the root element. */
  class?: string;
  title: string;
  strategies: readonly {
    label: string;
    models: readonly { id: string; label: string; requests: number; rate: number }[];
  }[];
  format: (cost: number) => string;
  gateway: string;
};
export function ModelRouter(p: ModelRouterProps) {
  const [index, pick] = createSignal(0);
  const models = () => p.strategies[index()]?.models ?? [];
  const sum = () => models().reduce((n, m) => n + m.requests, 0);
  const cost = () =>
    sum() ? p.format(models().reduce((n, m) => n + m.requests * m.rate, 0) / sum()) : "—";
  return (
    <div data-slot="model-router" class={cn("grid min-w-0 gap-2 text-ui-sm", p.class)}>
      <SegmentedControl
        size="sm"
        pill={false}
        ariaLabel={p.title}
        value={String(index())}
        options={p.strategies.map((item, i) => ({ value: String(i), label: item.label }))}
        onChange={(v) => pick(Number(v))}
      />
      <NetworkDiagram
        title={p.title}
        layout="columns"
        nodes={[
          { id: "@router", label: p.gateway, status: cost() },
          ...models().map((m) => ({
            ...m,
            status: sum() ? Math.round((m.requests * 100) / sum()) + "%" : "—",
          })),
        ]}
        edges={models().map((m, i) => ({
          from: "@router",
          to: m.id,
          track: i,
          weight: m.requests,
          active: m.requests > 0,
        }))}
      />
    </div>
  );
}
