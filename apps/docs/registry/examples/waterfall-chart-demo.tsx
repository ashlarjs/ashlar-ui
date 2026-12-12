import { BarChart, ChartTooltip, Grid, XAxis, YAxis } from "@ashlar-ui/ui/components/charts/bar-chart";
import { Waterfall, waterfallData } from "@ashlar-ui/ui/components/charts/waterfall";

const data = waterfallData([
  { name: "Gross P&L", value: 48_200 },
  { name: "Commissions", value: -6_400 },
  { name: "Fees", value: -2_900 },
  { name: "Borrow", value: -1_700 },
  { name: "Interest", value: 3_100 },
  { name: "Net P&L", total: true },
]);

const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });

export default function WaterfallChartDemo() {
  return (
    <div class="w-[40rem] max-w-full">
      <BarChart data={data} aria-label="From gross to net P&L for September" formatValue={(v) => usd.format(v)}>
        <Grid />
        <Waterfall label="Change" />
        <XAxis />
        <YAxis formatValue={(v) => `${v / 1000}K`} />
        <ChartTooltip />
      </BarChart>
    </div>
  );
}
