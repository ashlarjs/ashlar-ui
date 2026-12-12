import { createMemo, For, Show } from "solid-js";
import { scaleSqrt } from "d3-scale";
import { chartVars, isFiniteNumber, num, useChart, useChartHover, useSeriesDim, type Row } from "./chart";

export interface ScatterProps {
  /** Key of the y values; x comes from the chart's `xDataKey`. */
  dataKey: string;
  label?: string;
  /** Default: the next chart colour. */
  fill?: string;
  /** Per-point colour. */
  fillBy?: (row: Row, index: number) => string;
  /** Key that sizes each point (a bubble chart). */
  sizeKey?: string;
  /** Radius, or the radius range with `sizeKey`. Default 4, or [3, 18]. */
  radius?: number | [number, number];
  /** Fill opacity. Default 0.75. */
  fillOpacity?: number;
  yAxisId?: string;
  tooltip?: boolean;
  formatValue?: (value: number, row: Row) => string;
}

/** Points at (x, y), optionally sized by a third value. Goes inside `ScatterChart`. */
export function Scatter(props: ScatterProps) {
  const chart = useChart();
  const hover = useChartHover();
  chart.register(() => ({
    dataKey: props.dataKey,
    kind: "point",
    label: props.label,
    color: props.fill,
    yAxisId: props.yAxisId,
    tooltip: props.tooltip,
    formatValue: props.formatValue,
    colorOf: props.fillBy,
  }));
  const color = () => chart.seriesOf(props.dataKey)?.color ?? "var(--chart-1)";
  const dim = useSeriesDim(() => props.dataKey);
  const radiusOf = createMemo(() => {
    if (!props.sizeKey) {
      const r = typeof props.radius === "number" ? props.radius : 4;
      return () => r;
    }
    const range = Array.isArray(props.radius) ? props.radius : [3, 18];
    const values = chart.data().map((d) => num(d[props.sizeKey!])).filter(isFiniteNumber);
    const scale = scaleSqrt().domain([0, Math.max(1, ...values)]).range(range);
    return (row: Row) => scale(Math.max(0, num(row[props.sizeKey!]) || 0));
  });
  const points = createMemo(() => {
    const y = chart.yScale(props.yAxisId);
    const r = chart.reveal();
    return chart.data().flatMap((row, i) => {
      const v = num(row[props.dataKey]);
      if (!isFiniteNumber(v)) return [];
      return [{ i, cx: chart.x(row), cy: y(v), r: radiusOf()(row) * r, fill: props.fillBy ? props.fillBy(row, i) : color() }];
    });
  });
  return (
    <Show when={!chart.hidden().has(props.dataKey)}>
      <g data-slot="chart-scatter" style={{ opacity: dim() }}>
        <For each={points()} keyed={(p) => p.i}>
          {(p) => {
            const on = () => hover.index() === p().i;
            return (
              <circle
                cx={p().cx}
                cy={p().cy}
                r={on() ? p().r + 2 : p().r}
                fill={p().fill}
                fill-opacity={hover.index() == null || on() ? (props.fillOpacity ?? 0.75) : 0.25}
                stroke={on() ? chartVars.foreground : p().fill}
                stroke-width={on() ? 1.5 : 1}
                class="transition-[fill-opacity] duration-quick motion-reduce:transition-none"
              />
            );
          }}
        </For>
      </g>
    </Show>
  );
}
