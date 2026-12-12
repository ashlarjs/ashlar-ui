import { BarChart, ChartTooltip, Grid, XAxis, YAxis } from "@ashlar-ui/ui/components/charts/bar-chart";
import { BoxPlot, boxPlotData } from "@ashlar-ui/ui/components/charts/box-plot";

function sample(seed: number, mean: number, spread: number, n = 60) {
  let s = seed;
  const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  return Array.from({ length: n }, () => {
    const g = (r() + r() + r() + r() - 2) * spread;
    return +(mean + g + (r() > 0.96 ? spread * 3 * (r() > 0.5 ? 1 : -1) : 0)).toFixed(2);
  });
}

const data = boxPlotData({
  Trend: sample(3, 0.4, 1.6),
  Carry: sample(5, 0.2, 0.6),
  "Mean rev.": sample(7, 0.3, 1.1),
  Momentum: sample(11, 0.5, 2.1),
  Arbitrage: sample(13, 0.1, 0.3),
});

export default function BoxPlotDemo() {
  return (
    <div class="w-[36rem] max-w-full">
      <BarChart data={data} yDomainMode="floating" aria-label="Distribution of daily returns by strategy" formatValue={(v) => `${v.toFixed(2)}%`}>
        <Grid />
        <BoxPlot label="Median" />
        <XAxis />
        <YAxis formatValue={(v) => `${v}%`} />
        <ChartTooltip />
      </BarChart>
    </div>
  );
}
