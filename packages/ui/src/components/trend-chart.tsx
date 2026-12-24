import { createMemo } from "solid-js";
import { SeriesPlot } from "../lib/series-plot";
type Point = { label: string; value: number; previous?: number };
export type TrendChartProps = {
  /** Classes for the root element. */
  class?: string;
  title: string;
  headline?: string;
  delta?: string;
  tone?: "up" | "down";
  caption?: string;
  previousLabel?: string;
  data: readonly Point[];
  format: (n: number) => string;
  mode: "area" | "bars" | "line" | "sparkline";
};
export function TrendChart(p: TrendChartProps) {
  const data = createMemo(() => p.data.filter((v) => Number.isFinite(v.value)));
  const series = createMemo(() => [
    { label: p.title, values: data().map((v) => v.value) },
    {
      label: p.previousLabel ?? "Previous",
      comparison: true,
      values: data().map((v) => v.previous),
    },
  ]);
  return (
    <div data-slot="trend-chart" class={p.class}>
      <SeriesPlot
        title={p.title}
        labels={data().map((v) => v.label)}
        mode={p.mode}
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
