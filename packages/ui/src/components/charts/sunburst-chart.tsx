import { createMemo, For, Show } from "solid-js";
import { arc as d3arc } from "d3-shape";
import { chartColor, formatNumber } from "./chart";
import { createItemHover, createReveal, ItemChartFrame } from "./frame";
import { useFormatLocale, useLabels } from "../locale-provider";

export interface SunburstNode {
  name: string;
  /** Leaf size. Branches add up their children. */
  value?: number;
  color?: string;
  children?: SunburstNode[];
}

export interface SunburstChartProps {
  data: SunburstNode;
  /** Gap between segments in radians. Default 0.006. */
  padAngle?: number;
  formatValue?: (value: number) => string;
  animate?: boolean;
  height?: number;
  aspectRatio?: string;
  "aria-label"?: string;
  class?: string;
}

type Segment = {
  i: number;
  name: string;
  path: string[];
  value: number;
  depth: number;
  a0: number;
  a1: number;
  color: string;
  parent: number | null;
};

function sum(node: SunburstNode): number {
  return node.children?.length ? node.children.reduce((s, c) => s + sum(c), 0) : Math.max(0, node.value ?? 0);
}

/** Partitions a tree into rings: each segment's angle is its share of its parent. */
export function partition(root: SunburstNode): { segments: Segment[]; depth: number; total: number } {
  const segments: Segment[] = [];
  let maxDepth = 0;
  const total = sum(root);
  const walk = (node: SunburstNode, a0: number, a1: number, depth: number, color: string, path: string[], parent: number | null) => {
    const value = sum(node);
    let i: number | null = parent;
    if (depth > 0) {
      i = segments.length;
      segments.push({ i, name: node.name, path: [...path, node.name], value, depth, a0, a1, color, parent });
      maxDepth = Math.max(maxDepth, depth);
    }
    let a = a0;
    node.children?.forEach((child, k) => {
      const share = value ? sum(child) / value : 0;
      const next = a + (a1 - a0) * share;
      walk(child, a, next, depth + 1, child.color ?? (depth === 0 ? chartColor(k) : color), depth > 0 ? [...path, node.name] : path, i);
      a = next;
    });
  };
  walk(root, 0, Math.PI * 2, 0, "var(--chart-1)", [], null);
  return { segments, depth: maxDepth, total };
}

/** A hierarchy as nested rings, e.g. a portfolio by asset class, then sector, then position. */
export function SunburstChart(props: SunburstChartProps) {
  const locale = useFormatLocale();
  const labels = useLabels("chart");
  const hover = createItemHover();
  const tree = createMemo(() => partition(props.data));
  const fmt = (v: number) => (props.formatValue ? props.formatValue(v) : formatNumber(v, locale()));
  const share = (v: number) => `${tree().total ? ((v / tree().total) * 100).toFixed(1) : 0}%`;
  const describe = (i: number) => {
    const s = tree().segments[i];
    return s ? `${s.path.join(" › ")}: ${fmt(s.value)}, ${share(s.value)} of total` : "";
  };
  // Hovering a segment lights it and its ancestors.
  const lit = createMemo(() => {
    const set = new Set<number>();
    let i = hover.active();
    while (i != null) {
      set.add(i);
      i = tree().segments[i]?.parent ?? null;
    }
    return set;
  });
  return (
    <ItemChartFrame
      hover={hover}
      count={tree().segments.length}
      describe={describe}
      aria-label={props["aria-label"] ?? labels().sunburst}
      height={props.height}
      aspectRatio={props.aspectRatio}
      class={props.class}
    >
      {(size) => {
        const reveal = createReveal(() => size.width() > 0, () => props.animate);
        const outer = () => Math.min(size.width(), size.height()) / 2 - 4;
        const ring = () => (outer() * 0.72) / Math.max(1, tree().depth);
        const hole = () => outer() - ring() * tree().depth;
        const path = (s: Segment) =>
          d3arc()
            .padAngle(props.padAngle ?? 0.006)
            .cornerRadius(2)({
              innerRadius: hole() + (s.depth - 1) * ring() + 1,
              outerRadius: hole() + s.depth * ring(),
              startAngle: s.a0 * reveal(),
              endAngle: s.a1 * reveal(),
            }) ?? "";
        const active = () => (hover.active() == null ? null : tree().segments[hover.active()!]);
        return (
          <>
            <svg width={size.width()} height={size.height()} class="absolute inset-0 block" aria-hidden="true">
              <g transform={`translate(${size.width() / 2},${size.height() / 2})`}>
                <For each={tree().segments}>
                  {(s) => (
                    <path
                      d={path(s)}
                      fill={s.color}
                      fill-opacity={1 - (s.depth - 1) * 0.22}
                      style={{ opacity: hover.active() == null || lit().has(s.i) ? 1 : 0.3 }}
                      class="transition-opacity duration-quick ease-ash motion-reduce:transition-none"
                      onPointerEnter={() => hover.setActive(s.i)}
                    />
                  )}
                </For>
              </g>
            </svg>
            <div class="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
              <Show
                when={active()}
                fallback={
                  <>
                    <span class="text-ui-lg font-semibold tabular-nums">{fmt(tree().total)}</span>
                    <span class="text-ui-xs text-muted-foreground">{props.data.name}</span>
                  </>
                }
              >
                {(s) => (
                  <>
                    <span class="text-ui-lg font-semibold tabular-nums">{fmt(s().value)}</span>
                    <span class="max-w-[50%] truncate text-ui-xs text-muted-foreground">{s().name}</span>
                    <span class="text-ui-2xs text-muted-foreground tabular-nums">{share(s().value)}</span>
                  </>
                )}
              </Show>
            </div>
          </>
        );
      }}
    </ItemChartFrame>
  );
}
