import { createMemo, For } from "solid-js";
import { quantileSorted } from "d3-array";
import { chartVars, isFiniteNumber, num, useChart, useChartHover, type Row } from "./chart";
import { useLabels } from "../locale-provider";

export type BoxPlotStats = {
  min: number;
  q1: number;
  median: number;
  q3: number;
  max: number;
  outliers: number[];
}

/** Quartiles, Tukey whiskers (1.5 × IQR) and outliers of a sample. */
export function boxPlotStats(values: readonly number[]): BoxPlotStats {
  const v = values.filter(isFiniteNumber).sort((a, b) => a - b);
  if (!v.length) return { min: 0, q1: 0, median: 0, q3: 0, max: 0, outliers: [] };
  const q1 = quantileSorted(v, 0.25) ?? 0;
  const median = quantileSorted(v, 0.5) ?? 0;
  const q3 = quantileSorted(v, 0.75) ?? 0;
  const fence = (q3 - q1) * 1.5;
  const inside = v.filter((x) => x >= q1 - fence && x <= q3 + fence);
  return {
    min: inside[0] ?? q1,
    q1,
    median,
    q3,
    max: inside[inside.length - 1] ?? q3,
    outliers: v.filter((x) => x < q1 - fence || x > q3 + fence),
  };
}

/** One row per group from raw samples: `{ name, min, q1, median, q3, max, outliers }`. */
export function boxPlotData(groups: Record<string, readonly number[]>): (BoxPlotStats & { name: string })[] {
  return Object.entries(groups).map(([name, values]) => ({ name, ...boxPlotStats(values) }));
}

export interface BoxPlotProps {
  label?: string;
  /** Default: the next chart colour. */
  fill?: string;
  /** Box width as a share of the band. Default 0.8. */
  widthRatio?: number;
  yAxisId?: string;
}

/** Distributions per category as boxes and whiskers, inside a `BarChart`. Rows come from `boxPlotData`. */
export function BoxPlot(props: BoxPlotProps) {
  const chart = useChart();
  const hover = useChartHover();
  chart.register(() => ({
    dataKey: "median",
    kind: "range",
    label: props.label ?? chart.labels().median,
    color: props.fill,
    yAxisId: props.yAxisId,
    domainKeys: ["min", "max", "outliers"],
    tooltipRows: (row: Row) => {
      const f = (k: string) => chart.formatValue(num(row[k]));
      const out = [
        { label: chart.labels().max, value: f("max") },
        { label: "Q3", value: f("q3") },
        { label: chart.labels().median, value: f("median"), color: color() },
        { label: "Q1", value: f("q1") },
        { label: chart.labels().min, value: f("min") },
      ];
      const o = row.outliers as number[] | undefined;
      if (o?.length) out.push({ label: chart.labels().outliers, value: String(o.length) });
      return out;
    },
  }));
  const color = () => chart.seriesOf("median")?.color ?? "var(--chart-1)";
  const boxes = createMemo(() => {
    const y = chart.yScale(props.yAxisId);
    const w = chart.bandwidth() * (props.widthRatio ?? 0.8);
    const r = chart.reveal();
    return chart.data().map((row, i) => {
      const mid = num(row.median);
      const grow = (v: number) => y(mid + (num(v) - mid) * r);
      return {
        i,
        cx: chart.x(row),
        w,
        min: grow(row.min as number),
        q1: grow(row.q1 as number),
        median: y(mid),
        q3: grow(row.q3 as number),
        max: grow(row.max as number),
        outliers: ((row.outliers as number[] | undefined) ?? []).map((o) => grow(o)),
      };
    });
  });
  return (
    <g data-slot="chart-box-plot">
      <For each={boxes()} keyed={(b) => b.i}>
        {(b) => (
          <g
            stroke={color()}
            style={{ opacity: hover.index() == null || hover.index() === b().i ? 1 : 0.4 }}
            class="transition-opacity duration-quick ease-ash motion-reduce:transition-none"
          >
            <line x1={b().cx} x2={b().cx} y1={b().max} y2={b().q3} stroke-width={1.5} />
            <line x1={b().cx} x2={b().cx} y1={b().q1} y2={b().min} stroke-width={1.5} />
            <line x1={b().cx - b().w / 4} x2={b().cx + b().w / 4} y1={b().max} y2={b().max} stroke-width={1.5} />
            <line x1={b().cx - b().w / 4} x2={b().cx + b().w / 4} y1={b().min} y2={b().min} stroke-width={1.5} />
            <rect
              x={b().cx - b().w / 2}
              y={b().q3}
              width={b().w}
              height={Math.max(1, b().q1 - b().q3)}
              rx={3}
              fill={`color-mix(in oklab, ${color()} 22%, transparent)`}
              stroke-width={1.5}
            />
            <line x1={b().cx - b().w / 2} x2={b().cx + b().w / 2} y1={b().median} y2={b().median} stroke-width={2.5} />
            <For each={b().outliers}>{(o) => <circle cx={b().cx} cy={o} r={2.5} fill={chartVars.surface} stroke-width={1.25} />}</For>
          </g>
        )}
      </For>
    </g>
  );
}
