import { Bar, BarChart, ChartTooltip, Grid, XAxis, YAxis } from "@ashlar-ui/ui/components/charts/bar-chart";

const data = [
  { name: "Jan", pnl: 4_200 },
  { name: "Feb", pnl: -1_800 },
  { name: "Mar", pnl: 6_900 },
  { name: "Apr", pnl: 2_400 },
  { name: "May", pnl: -3_100 },
  { name: "Jun", pnl: 5_600 },
  { name: "Jul", pnl: 7_800 },
  { name: "Aug", pnl: -900 },
  { name: "Sep", pnl: 3_300 },
  { name: "Oct", pnl: 4_700 },
  { name: "Nov", pnl: -2_200 },
  { name: "Dec", pnl: 8_100 },
];

const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0, signDisplay: "exceptZero" });

export default function BarChartDemo() {
  return (
    <div class="w-[40rem] max-w-full">
      <BarChart data={data} aria-label="Monthly P&L for 2026" formatValue={(v) => usd.format(v)}>
        <Grid />
        <Bar dataKey="pnl" label="P&L" fillBy={(row) => ((row.pnl as number) >= 0 ? "var(--success)" : "var(--destructive)")} />
        <XAxis />
        <YAxis formatValue={(v) => `${v / 1000}K`} />
        <ChartTooltip />
      </BarChart>
    </div>
  );
}
