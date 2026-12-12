import { createMemo, Show } from "solid-js";
import { curveMonotoneX, line as d3line, type CurveFactory } from "d3-shape";
import { isFiniteNumber, num, useChart, useChartHover, useSeriesDim, type Row } from "./chart";

/** Which sides of a line fade out: both, one, none, or `{ left, right }` as % of the plot (0–50). */
export type FadeEdges = boolean | "left" | "right" | { left?: number; right?: number };

export function fadeStops(fade: FadeEdges | undefined): { offset: string; opacity: number }[] {
  let l = 15;
  let r = 15;
  if (fade === false) l = r = 0;
  else if (fade === "left") r = 0;
  else if (fade === "right") l = 0;
  else if (typeof fade === "object") {
    l = Math.min(50, Math.max(0, fade.left ?? 0));
    r = Math.min(50, Math.max(0, fade.right ?? 0));
  }
  return [
    { offset: "0%", opacity: l > 0 ? 0 : 1 },
    { offset: `${l}%`, opacity: 1 },
    { offset: `${100 - r}%`, opacity: 1 },
    { offset: "100%", opacity: r > 0 ? 0 : 1 },
  ];
}

export interface LineProps {
  /** Key of the values to plot. */
  dataKey: string;
  /** Name in the tooltip and legend. Default: `dataKey`. */
  label?: string;
  /** Default: the next chart colour. */
  stroke?: string;
  /** Default 2. */
  strokeWidth?: number;
  /** Default `curveMonotoneX`, which never overshoots the data. */
  curve?: CurveFactory;
  /** Value axis. Default `"left"`. */
  yAxisId?: string;
  /** Fade the stroke out toward the plot edges. Default true. */
  fadeEdges?: FadeEdges;
  /** While hovering, dim the line and keep a short segment around the point bright. Default true. */
  showHighlight?: boolean;
  /** Points either side of the hovered one the bright segment covers. Default 1. */
  highlightSpan?: number;
  /** Soft blurred copy of the stroke behind it. */
  glow?: boolean;
  /** Small circles at every point. */
  showMarkers?: boolean;
  /** Dash the line from this row on, e.g. for a projection. */
  dashFromIndex?: number;
  /** Dash pattern for the whole line, or the tail with `dashFromIndex`. Default `"5 4"` for the tail. */
  strokeDasharray?: string;
  /** Join across missing values. Default true; `false` leaves gaps. */
  connectNulls?: boolean;
  /** Listed in the tooltip and legend. Default true. */
  tooltip?: boolean;
  /** Formats this series' values in the tooltip. */
  formatValue?: (value: number, row: Row) => string;
}

/** A series drawn as a line. Goes inside `LineChart` or `ComposedChart`. */
export function Line(props: LineProps) {
  const chart = useChart();
  const hover = useChartHover();
  chart.register(() => ({
    dataKey: props.dataKey,
    kind: "line",
    label: props.label,
    color: props.stroke,
    yAxisId: props.yAxisId,
    tooltip: props.tooltip,
    formatValue: props.formatValue,
  }));
  const series = () => chart.seriesOf(props.dataKey);
  const color = () => series()?.color ?? "var(--chart-1)";
  const dim = useSeriesDim(() => props.dataKey);
  const gradientId = () => `${chart.id}-line-${props.dataKey.replace(/[^a-zA-Z0-9_-]/g, "")}`;

  const generator = createMemo(() => {
    const y = chart.yScale(props.yAxisId);
    const connect = props.connectNulls !== false;
    return d3line<Row>()
      .x((d) => chart.x(d))
      .y((d) => y(num(d[props.dataKey])))
      .defined((d) => !connect || isFiniteNumber(num(d[props.dataKey])))
      .curve(props.curve ?? curveMonotoneX);
  });
  const rows = createMemo(() => {
    const all = chart.renderData();
    return props.connectNulls === false ? all : all.filter((d) => isFiniteNumber(num(d[props.dataKey])));
  });
  const fullPath = createMemo(() => generator()(rows()) ?? "");
  const split = createMemo(() => {
    const from = props.dashFromIndex;
    if (from == null) return null;
    const data = chart.data();
    const pivot = data[Math.max(0, Math.min(data.length - 1, from))];
    if (!pivot) return null;
    const px = chart.x(pivot);
    const all = rows();
    const head = all.filter((d) => chart.x(d) <= px);
    const tail = all.filter((d) => chart.x(d) >= px);
    return { head: generator()(head) ?? "", tail: generator()(tail) ?? "" };
  });
  const highlight = createMemo(() => {
    if (props.showHighlight === false) return null;
    const i = hover.index();
    if (i == null) return null;
    const data = chart.data();
    const span = props.highlightSpan ?? 1;
    const seg = data.slice(Math.max(0, i - span), Math.min(data.length, i + span + 1)).filter((d) => isFiniteNumber(num(d[props.dataKey])));
    return seg.length > 1 ? (generator()(seg) ?? null) : null;
  });
  const stroke = () => (props.fadeEdges === false ? color() : `url(#${gradientId()})`);
  const width = () => props.strokeWidth ?? 2;
  const baseOpacity = () => (highlight() ? 0.3 : 1) * dim();

  return (
    <Show when={!chart.hidden().has(props.dataKey)}>
      <g data-slot="chart-line" clip-path={`url(#${chart.id}-reveal)`}>
        <defs>
          <linearGradient id={gradientId()} gradientUnits="userSpaceOnUse" x1={0} x2={chart.innerWidth()} y1={0} y2={0}>
            {fadeStops(props.fadeEdges).map((s) => (
              <stop offset={s.offset} stop-color={color()} stop-opacity={s.opacity} />
            ))}
          </linearGradient>
          <Show when={props.glow}>
            <filter id={`${gradientId()}-glow`} x="-20%" y="-50%" width="140%" height="200%">
              <feGaussianBlur stdDeviation={6} />
            </filter>
          </Show>
        </defs>
        <Show when={props.glow}>
          <path d={fullPath()} fill="none" stroke={stroke()} stroke-width={width() * 2} stroke-opacity={0.6 * dim()} filter={`url(#${gradientId()}-glow)`} />
        </Show>
        <Show
          when={split()}
          fallback={
            <path
              d={fullPath()}
              fill="none"
              stroke={stroke()}
              stroke-width={width()}
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-dasharray={props.strokeDasharray}
              stroke-opacity={baseOpacity()}
              class="transition-[stroke-opacity] duration-quick ease-ash motion-reduce:transition-none"
            />
          }
        >
          {(s) => (
            <>
              <path d={s().head} fill="none" stroke={stroke()} stroke-width={width()} stroke-linecap="round" stroke-linejoin="round" stroke-opacity={baseOpacity()} />
              <path
                d={s().tail}
                fill="none"
                stroke={stroke()}
                stroke-width={width()}
                stroke-linecap="round"
                stroke-dasharray={props.strokeDasharray ?? "5 4"}
                stroke-opacity={baseOpacity()}
              />
            </>
          )}
        </Show>
        <Show when={highlight()}>
          {(d) => <path d={d()} fill="none" stroke={color()} stroke-width={width()} stroke-linecap="round" stroke-linejoin="round" />}
        </Show>
        <Show when={props.showMarkers}>
          <g fill={chartVarsSurface} stroke={color()} stroke-width={1.5} opacity={dim()}>
            {rows().map((d) => (
              <circle cx={chart.x(d)} cy={chart.yScale(props.yAxisId)(num(d[props.dataKey]))} r={3} />
            ))}
          </g>
        </Show>
      </g>
    </Show>
  );
}

const chartVarsSurface = "var(--background)";
