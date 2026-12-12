import { Bar, BarChart, ChartLegend, ChartTooltip, Grid, XAxis, YAxis } from "@ashlar-ui/ui/components/charts/bar-chart";

const data = [
  { name: "Q1", longs: 18.2, shorts: 9.4 },
  { name: "Q2", longs: 21.5, shorts: 12.1 },
  { name: "Q3", longs: 16.8, shorts: 14.6 },
  { name: "Q4", longs: 24.3, shorts: 10.2 },
];

export default function GroupedBarChart() {
  return (
    <div class="w-[32rem] max-w-full">
      <BarChart data={data} aria-label="Gross long and short exposure by quarter, in millions" formatValue={(v) => `$${v}M`}>
        <Grid />
        <Bar dataKey="longs" label="Longs" />
        <Bar dataKey="shorts" label="Shorts" />
        <XAxis />
        <YAxis />
        <ChartTooltip />
        <ChartLegend />
      </BarChart>
    </div>
  );
}
