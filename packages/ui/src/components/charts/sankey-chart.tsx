import { createMemo, For, Show } from "solid-js";
import { sankey as d3sankey, sankeyLinkHorizontal, type SankeyLink, type SankeyNode } from "d3-sankey";
import { chartColor, formatNumber } from "./chart";
import { createItemHover, createReveal, ItemChartFrame, ItemTooltip } from "./frame";
import { useFormatLocale, useLabels } from "../locale-provider";

export interface SankeyNodeInput {
  id: string;
  label?: string;
  color?: string;
}

export interface SankeyLinkInput {
  source: string;
  target: string;
  value: number;
}

export interface SankeyChartProps {
  nodes: SankeyNodeInput[];
  links: SankeyLinkInput[];
  /** Node bar width in px. Default 12. */
  nodeWidth?: number;
  /** Vertical gap between nodes in px. Default 14. */
  nodePadding?: number;
  formatValue?: (value: number) => string;
  animate?: boolean;
  height?: number;
  aspectRatio?: string;
  "aria-label"?: string;
  class?: string;
}

type N = SankeyNode<SankeyNodeInput & { color: string; index2: number }, SankeyLinkInput>;
type L = SankeyLink<SankeyNodeInput & { color: string; index2: number }, SankeyLinkInput>;

/** Flows between stages as bands whose width is the amount, e.g. capital from accounts into strategies. */
export function SankeyChart(props: SankeyChartProps) {
  const locale = useFormatLocale();
  const labels = useLabels("chart");
  const hover = createItemHover();
  const fmt = (v: number) => (props.formatValue ? props.formatValue(v) : formatNumber(v, locale()));
  const labelOf = (id: string) => props.nodes.find((n) => n.id === id)?.label ?? id;
  const describe = (i: number) => {
    const node = props.nodes[i];
    if (!node) return "";
    const inflow = props.links.filter((l) => l.target === node.id);
    const outflow = props.links.filter((l) => l.source === node.id);
    const parts = [
      ...inflow.map((l) => `${fmt(l.value)} from ${labelOf(l.source)}`),
      ...outflow.map((l) => `${fmt(l.value)} to ${labelOf(l.target)}`),
    ];
    return `${labelOf(node.id)}: ${parts.join(", ")}`;
  };
  return (
    <ItemChartFrame
      hover={hover}
      count={props.nodes.length}
      describe={describe}
      aria-label={props["aria-label"] ?? labels().sankey}
      height={props.height}
      aspectRatio={props.aspectRatio ?? "2 / 1"}
      class={props.class}
    >
      {(size) => {
        const reveal = createReveal(() => size.width() > 0, () => props.animate);
        const graph = createMemo(() => {
          const gen = d3sankey<SankeyNodeInput & { color: string; index2: number }, SankeyLinkInput>()
            .nodeId((d) => d.id)
            .nodeWidth(props.nodeWidth ?? 12)
            .nodePadding(props.nodePadding ?? 14)
            .extent([
              [1, 4],
              [size.width() - 1, size.height() - 4],
            ]);
          return gen({
            nodes: props.nodes.map((n, i) => ({ ...n, color: n.color ?? chartColor(i), index2: i })),
            links: props.links.map((l) => ({ ...l })),
          });
        });
        const activeId = () => (hover.active() == null ? null : props.nodes[hover.active()!]?.id);
        const touches = (l: L) => {
          const id = activeId();
          return id == null || (l.source as N).id === id || (l.target as N).id === id;
        };
        const linkPath = sankeyLinkHorizontal();
        const activeNode = () => graph().nodes.find((n) => n.id === activeId());
        return (
          <>
            <svg width={size.width()} height={size.height()} class="absolute inset-0 block overflow-visible" aria-hidden="true">
              <g fill="none" style={{ opacity: reveal() }}>
                <For each={graph().links}>
                  {(l) => (
                    <path
                      d={linkPath(l) ?? ""}
                      stroke={(l.source as N).color}
                      stroke-width={Math.max(1, l.width ?? 1)}
                      stroke-opacity={touches(l) ? (activeId() ? 0.5 : 0.3) : 0.08}
                      class="transition-[stroke-opacity] duration-quick ease-ash motion-reduce:transition-none"
                    />
                  )}
                </For>
              </g>
              <For each={graph().nodes}>
                {(n) => {
                  const left = () => (n.x0 ?? 0) < size.width() / 2;
                  return (
                    <g onPointerEnter={() => hover.setActive(n.index2)}>
                      <rect
                        x={n.x0}
                        y={n.y0}
                        width={(n.x1 ?? 0) - (n.x0 ?? 0)}
                        height={Math.max(1, ((n.y1 ?? 0) - (n.y0 ?? 0)) * reveal())}
                        rx={2}
                        fill={n.color}
                      />
                      <text
                        x={left() ? (n.x1 ?? 0) + 6 : (n.x0 ?? 0) - 6}
                        y={((n.y0 ?? 0) + (n.y1 ?? 0)) / 2}
                        text-anchor={left() ? "start" : "end"}
                        dominant-baseline="middle"
                        class="fill-foreground text-ui-xs"
                      >
                        {n.label ?? n.id}
                      </text>
                    </g>
                  );
                }}
              </For>
            </svg>
            <Show when={activeNode()}>
              {(n) => (
                <ItemTooltip x={(n().x0! + n().x1!) / 2} y={(n().y0! + n().y1!) / 2} width={size.width()}>
                  <span class="text-muted-foreground">{n().label ?? n().id}</span> <span class="font-medium tabular-nums">{fmt(n().value ?? 0)}</span>
                </ItemTooltip>
              )}
            </Show>
          </>
        );
      }}
    </ItemChartFrame>
  );
}
