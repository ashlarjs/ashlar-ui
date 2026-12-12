import { ChartTooltip, Grid, Line, LineChart, XAxis, YAxis } from "@ashlar-ui/ui/components/charts/line-chart";

// Twelve months of fund AUM: nine actual, three projected.
const aum = [182, 188, 185, 194, 201, 198, 209, 216, 221, 228, 236, 244];
const data = aum.map((value, i) => ({ date: new Date(2026, i, 1), aum: value }));

export default function LineChartProjection() {
  return (
    <div class="w-[40rem] max-w-full">
      <LineChart
        data={data}
        yDomainMode="floating"
        aria-label="Assets under management, actual to September then projected"
        formatX={(d) => (d as Date).toLocaleDateString("en-US", { month: "long", year: "numeric" })}
        formatValue={(v) => `$${v}M`}
      >
        <Grid />
        <Line dataKey="aum" label="AUM" dashFromIndex={8} showMarkers />
        <XAxis formatTick={(d) => (d as Date).toLocaleDateString("en-US", { month: "short" })} />
        <YAxis formatValue={(v) => `$${v}M`} />
        <ChartTooltip />
      </LineChart>
    </div>
  );
}
