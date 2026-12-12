import { ChartTooltip, Grid, LineChart, XAxis, YAxis } from "@ashlar-ui/ui/components/charts/line-chart";
import { ProfitLossLine } from "@ashlar-ui/ui/components/charts/profit-loss-line";

function rng(seed: number) {
  let s = seed;
  return () => ((s = (s * 16807) % 2147483647) / 2147483647) - 0.5;
}

const r = rng(9);
let pnl = 0;
const data = Array.from({ length: 80 }, (_, i) => ({
  date: new Date(2026, 4, 1 + i),
  pnl: Math.round((pnl += Math.sin(i / 9) * 900 + r() * 1600)),
}));

const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0, signDisplay: "exceptZero" });

export default function ProfitLossLineDemo() {
  return (
    <div class="w-[40rem] max-w-full">
      <LineChart data={data} aria-label="Cumulative P&L, May to July" formatValue={(v) => usd.format(v)}>
        <Grid />
        <ProfitLossLine dataKey="pnl" label="Cumulative P&L" />
        <XAxis />
        <YAxis formatValue={(v) => `${v / 1000}K`} />
        <ChartTooltip />
      </LineChart>
    </div>
  );
}
