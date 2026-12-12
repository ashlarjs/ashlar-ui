import { Bar, BarChart, ChartLegend, ChartTooltip, Grid, XAxis, YAxis } from "@ashlar-ui/ui/components/charts/bar-chart";

const data = ["Mon", "Tue", "Wed", "Thu", "Fri"].map((name, i) => ({
  name,
  commissions: 120 + i * 14,
  fees: 60 + ((i * 37) % 40),
  borrow: 30 + ((i * 23) % 25),
}));

export default function StackedBarChart() {
  return (
    <div class="w-[32rem] max-w-full">
      <BarChart data={data} stacked aria-label="Trading costs by weekday" formatValue={(v) => `$${v}`}>
        <Grid />
        <Bar dataKey="commissions" label="Commissions" stackGap={2} />
        <Bar dataKey="fees" label="Exchange fees" stackGap={2} />
        <Bar dataKey="borrow" label="Borrow" stackGap={2} />
        <XAxis />
        <YAxis />
        <ChartTooltip />
        <ChartLegend />
      </BarChart>
    </div>
  );
}
