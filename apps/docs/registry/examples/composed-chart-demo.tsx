import { Bar, ChartLegend, ChartTooltip, ComposedChart, Grid, Line, XAxis, YAxis } from "@ashlar-ui/ui/components/charts/composed-chart";

function rng(seed: number) {
  let s = seed;
  return () => ((s = (s * 16807) % 2147483647) / 2147483647) - 0.5;
}

const r = rng(5);
let cum = 0;
const data = Array.from({ length: 30 }, (_, i) => {
  const daily = Math.round(r() * 5000 + 600);
  return { date: new Date(2026, 9, 1 + i), daily, cumulative: (cum += daily) };
});

const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });

export default function ComposedChartDemo() {
  return (
    <div class="w-[40rem] max-w-full">
      <ComposedChart data={data} aria-label="Daily P&L bars with cumulative P&L line, October" formatValue={(v) => usd.format(v)}>
        <Grid />
        <Bar dataKey="daily" label="Daily P&L" fillBy={(row) => ((row.daily as number) >= 0 ? "var(--success)" : "var(--destructive)")} />
        <Line dataKey="cumulative" label="Cumulative" yAxisId="right" stroke="var(--chart-1)" fadeEdges={false} />
        <XAxis />
        <YAxis formatValue={(v) => `${v / 1000}K`} />
        <YAxis yAxisId="right" orientation="right" formatValue={(v) => `${v / 1000}K`} />
        <ChartTooltip />
        <ChartLegend />
      </ComposedChart>
    </div>
  );
}
