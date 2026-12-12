import { createMemo, For, Show } from "solid-js";
import { area as d3area, curveMonotoneX, line as d3line, type CurveFactory } from "d3-shape";
import { isFiniteNumber, num, useChart, useChartHover, useSeriesDim, type Row } from "./chart";
import { fadeStops, type FadeEdges } from "./line";

export interface AreaProps {
  /** Key of the values to plot. */
  dataKey: string;
  /** Name in the tooltip and legend. Default: `dataKey`. */
  label?: string;
  /** Default: the next chart colour. */
  fill?: string;
  /** Edge line colour. Default: `fill`. */
  stroke?: string;
  /** Fill opacity at the top of the gradient. Default 0.35. */
  fillOpacity?: number;
  /** Fill opacity at the baseline. Default 0. */
  gradientToOpacity?: number;
  /** Default 2. */
  strokeWidth?: number;
  /** Draw the edge line. Default true. */
  showLine?: boolean;
  /** Default `curveMonotoneX`. */
  curve?: CurveFactory;
  /** Value axis. Default `"left"`. */
  yAxisId?: string;
  /** Fade toward the plot edges. Default false. */
  fadeEdges?: FadeEdges;
  /** While hovering, dim the edge line except a short segment around the point. Default true. */
  showHighlight?: boolean;
  /** Key of a lower edge, for a band between two series (e.g. a range or a cone). Default: zero. */
  baseKey?: string;
  /** Dash the edge line from this row on. */
  dashFromIndex?: number;
  /** Listed in the tooltip and legend. Default true. */
  tooltip?: boolean;
  formatValue?: (value: number, row: Row) => string;
}

/** A series drawn as a filled area under its line. Stacks when its chart is `stacked`. */
export function Area(props: AreaProps) {
  const chart = useChart();
  const hover = useChartHover();
  chart.register(() => ({
    dataKey: props.dataKey,
    kind: "area",
    label: props.label,
    color: props.stroke ?? props.fill,
    yAxisId: props.yAxisId,
    tooltip: props.tooltip,
    domainKeys: props.baseKey ? [props.baseKey] : undefined,
    stack: props.baseKey ? false : undefined,
    formatValue: props.formatValue,
  }));
  const color = () => chart.seriesOf(props.dataKey)?.color ?? "var(--chart-1)";
  const fill = () => props.fill ?? color();
  const dim = useSeriesDim(() => props.dataKey);
  const gid = () => `${chart.id}-area-${props.dataKey.replace(/[^a-zA-Z0-9_-]/g, "")}`;

  // Row index → [lower, upper] in value space.
  const bounds = createMemo(() => {
    const stack = chart.stackOf(props.dataKey);
    const data = chart.data();
    const index = new Map<Row, number>();
    data.forEach((d, i) => index.set(d, i));
    return (d: Row): [number, number] => {
      if (stack) {
        const i = index.get(d) ?? 0;
        return [stack.lo[i], stack.hi[i]];
      }
      const lo = props.baseKey ? num(d[props.baseKey]) : 0;
      return [lo, num(d[props.dataKey])];
    };
  });
  const rows = createMemo(() => {
    const b = bounds();
    // Stacks need every row; decimation would desync them from the stack arrays' indexes.
    const source = chart.stacked() ? chart.data() : chart.renderData();
    return source.filter((d) => isFiniteNumber(b(d)[1]));
  });
  const areaPath = createMemo(() => {
    const y = chart.yScale(props.yAxisId);
    const b = bounds();
    const domainLo = y.domain()[0];
    return (
      d3area<Row>()
        .x((d) => chart.x(d))
        .y0((d) => y(Math.max(domainLo, b(d)[0])))
        .y1((d) => y(b(d)[1]))
        .curve(props.curve ?? curveMonotoneX)(rows()) ?? ""
    );
  });
  const linePath = (subset: Row[]) => {
    const y = chart.yScale(props.yAxisId);
    const b = bounds();
    return (
      d3line<Row>()
        .x((d) => chart.x(d))
        .y((d) => y(b(d)[1]))
        .curve(props.curve ?? curveMonotoneX)(subset) ?? ""
    );
  };
  const edge = createMemo(() => {
    const all = rows();
    const from = props.dashFromIndex;
    if (from == null) return { head: linePath(all), tail: "" };
    const pivot = chart.data()[Math.min(chart.data().length - 1, Math.max(0, from))];
    const px = pivot ? chart.x(pivot) : Number.POSITIVE_INFINITY;
    return { head: linePath(all.filter((d) => chart.x(d) <= px)), tail: linePath(all.filter((d) => chart.x(d) >= px)) };
  });
  const highlight = createMemo(() => {
    if (props.showHighlight === false || props.showLine === false) return null;
    const i = hover.index();
    if (i == null) return null;
    const data = chart.data();
    const seg = data.slice(Math.max(0, i - 1), Math.min(data.length, i + 2)).filter((d) => isFiniteNumber(bounds()(d)[1]));
    return seg.length > 1 ? linePath(seg) : null;
  });
  const lineOpacity = () => (highlight() ? 0.45 : 1) * dim();

  return (
    <Show when={!chart.hidden().has(props.dataKey)}>
      <g data-slot="chart-area" clip-path={`url(#${chart.id}-reveal)`} opacity={dim() < 1 ? 0.5 : 1} class="transition-opacity duration-quick">
        <defs>
          <linearGradient id={`${gid()}-fill`} x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stop-color={fill()} stop-opacity={props.fillOpacity ?? 0.35} />
            <stop offset="100%" stop-color={fill()} stop-opacity={props.gradientToOpacity ?? 0} />
          </linearGradient>
          <Show when={props.fadeEdges}>
            <linearGradient id={`${gid()}-fade`} gradientUnits="userSpaceOnUse" x1={0} x2={chart.innerWidth()} y1={0} y2={0}>
              <For each={fadeStops(props.fadeEdges)}>{(s) => <stop offset={s.offset} stop-color="white" stop-opacity={s.opacity} />}</For>
            </linearGradient>
            <mask id={`${gid()}-mask`}>
              <rect x={0} y={-8} width={chart.innerWidth()} height={chart.innerHeight() + 16} fill={`url(#${gid()}-fade)`} />
            </mask>
          </Show>
        </defs>
        <g mask={props.fadeEdges ? `url(#${gid()}-mask)` : undefined}>
          <path d={areaPath()} fill={`url(#${gid()}-fill)`} />
          <Show when={props.showLine !== false}>
            <path
              d={edge().head}
              fill="none"
              stroke={color()}
              stroke-width={props.strokeWidth ?? 2}
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-opacity={lineOpacity()}
            />
            <Show when={edge().tail}>
              <path d={edge().tail} fill="none" stroke={color()} stroke-width={props.strokeWidth ?? 2} stroke-dasharray="5 4" stroke-opacity={lineOpacity()} />
            </Show>
          </Show>
          <Show when={highlight()}>
            {(d) => <path d={d()} fill="none" stroke={color()} stroke-width={props.strokeWidth ?? 2} stroke-linecap="round" stroke-linejoin="round" />}
          </Show>
        </g>
      </g>
    </Show>
  );
}
