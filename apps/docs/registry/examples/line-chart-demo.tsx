import { ChartTooltip, Grid, Line, LineChart, XAxis, YAxis } from "@ashlar-ui/ui/components/charts/line-chart";

// A seeded random walk: the same curve on every render.
function walk(seed: number, days: number, start: number, drift: number, vol: number) {
  let s = seed;
  const rand = () => ((s = (s * 16807) % 2147483647) / 2147483647) - 0.5;
  let v = start;
  return Array.from({ length: days }, () => (v *= 1 + drift + rand() * vol));
}

const days = 120;
const equity = walk(7, days, 100_000, 0.0012, 0.022);
const benchmark = walk(11, days, 100_000, 0.0006, 0.014);
const data = equity.map((value, i) => ({
  date: new Date(2026, 0, 2 + i),
  equity: Math.round(value),
  benchmark: Math.round(benchmark[i]),
}));

const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });

export default function LineChartDemo() {
  return (
    <div class="w-[40rem] max-w-full">
      <LineChart data={data} yDomainMode="floating" aria-label="Equity curve against benchmark, January to April" formatValue={(v) => usd.format(v)}>
        <Grid />
        <Line dataKey="benchmark" label="Benchmark" stroke="var(--chart-8)" strokeWidth={1.5} />
        <Line dataKey="equity" label="Equity" />
        <XAxis />
        <YAxis formatValue={(v) => `$${Math.round(v / 1000)}K`} />
        <ChartTooltip />
      </LineChart>
    </div>
  );
}
