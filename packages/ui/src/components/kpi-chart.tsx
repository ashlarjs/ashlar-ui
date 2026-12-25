import { createMemo } from "solid-js";
import { SeriesPlot } from "../lib/series-plot";
type Point = { label: string; value: number; others: readonly number[] };
export type KpiChartProps = {
  /** Classes for the root element. */
  class?: string;
  title: string;
  headline?: string;
  delta?: string;
  tone?: "up" | "down";
  caption?: string;

  data: readonly Point[];
  format: (n: number) => string;
  series: readonly string[];
};
export function KpiChart(p: KpiChartProps) {
  const data = createMemo(() => p.data.filter((v) => Number.isFinite(v.value)));
  const series = createMemo(() =>
    p.series.length
      ? p.series.map((label, j) => ({ label, values: data().map((v) => v.others[j]) }))
      : [{ label: p.title, values: data().map((v) => v.value) }],
  );
  return (
    <div data-slot="kpi-chart" class={p.class}>
      <SeriesPlot
        title={p.title}
        labels={data().map((v) => v.label)}
        mode={"line"}
        format={p.format}
        series={series()}
        headline={p.headline ?? (data().length ? p.format(data().at(-1)!.value) : "")}
        caption={p.caption}
        delta={p.delta}
        tone={p.tone}
      />
    </div>
  );
}
