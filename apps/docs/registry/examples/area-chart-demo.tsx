import { Area, AreaChart, ChartTooltip, Grid, XAxis, YAxis } from "@ashlar-ui/ui/components/charts/area-chart";

function rng(seed: number) {
  let s = seed;
  return () => ((s = (s * 16807) % 2147483647) / 2147483647) - 0.5;
}

const r = rng(3);
let nav = 250_000;
const data = Array.from({ length: 90 }, (_, i) => ({
  date: new Date(2026, 6, 1 + i),
  nav: Math.round((nav *= 1 + 0.0015 + r() * 0.02)),
}));

const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });

export default function AreaChartDemo() {
  return (
    <div class="w-[40rem] max-w-full">
      <AreaChart data={data} yDomainMode="floating" aria-label="Fund net asset value, July to September" formatValue={(v) => usd.format(v)}>
        <Grid />
        <Area dataKey="nav" label="NAV" />
        <XAxis />
        <YAxis formatValue={(v) => `$${Math.round(v / 1000)}K`} />
        <ChartTooltip />
      </AreaChart>
    </div>
  );
}
