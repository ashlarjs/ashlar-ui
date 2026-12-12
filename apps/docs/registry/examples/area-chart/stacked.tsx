import { Area, AreaChart, ChartLegend, ChartTooltip, Grid, XAxis, YAxis } from "@ashlar-ui/ui/components/charts/area-chart";

function rng(seed: number) {
  let s = seed;
  return () => ((s = (s * 16807) % 2147483647) / 2147483647) - 0.5;
}

const r = rng(21);
const data = Array.from({ length: 60 }, (_, i) => ({
  date: new Date(2026, 3, 1 + i),
  equities: Math.round(52 + i * 0.3 + r() * 6),
  futures: Math.round(28 + Math.sin(i / 6) * 6 + r() * 4),
  options: Math.round(14 + i * 0.12 + r() * 3),
}));

export default function StackedAreaChart() {
  return (
    <div class="w-[40rem] max-w-full">
      <AreaChart data={data} stacked aria-label="Gross exposure by asset class, in millions" formatValue={(v) => `$${v}M`}>
        <Grid />
        <Area dataKey="equities" label="Equities" />
        <Area dataKey="futures" label="Futures" />
        <Area dataKey="options" label="Options" />
        <XAxis />
        <YAxis formatValue={(v) => `$${v}M`} />
        <ChartTooltip />
        <ChartLegend />
      </AreaChart>
    </div>
  );
}
