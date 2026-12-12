import { ChartTooltip, Grid, Scatter, ScatterChart, XAxis, YAxis } from "@ashlar-ui/ui/components/charts/scatter-chart";

// Strategies by annualised volatility (x) and return (y), sized by capital.
const strategies = [
  { name: "Trend", x: 14.2, ret: 11.8, capital: 42 },
  { name: "Carry", x: 6.1, ret: 5.4, capital: 65 },
  { name: "Mean reversion", x: 9.8, ret: 8.9, capital: 28 },
  { name: "Momentum", x: 18.5, ret: 13.1, capital: 35 },
  { name: "Value", x: 12.4, ret: 4.2, capital: 22 },
  { name: "Volatility", x: 21.3, ret: -3.6, capital: 12 },
  { name: "Arbitrage", x: 3.2, ret: 3.9, capital: 54 },
  { name: "Event", x: 11.1, ret: 9.6, capital: 18 },
].sort((a, b) => a.x - b.x);

export default function ScatterChartDemo() {
  return (
    <div class="w-[36rem] max-w-full">
      <ScatterChart
        data={strategies}
        aria-label="Strategy return against volatility, sized by capital"
        formatX={(v) => `Volatility ${v}%`}
        formatValue={(v) => `${v}%`}
        yDomainMode="include-zero"
      >
        <Grid vertical />
        <Scatter
          dataKey="ret"
          label="Return"
          sizeKey="capital"
          fillBy={(row) => ((row.ret as number) >= 0 ? "var(--chart-1)" : "var(--destructive)")}
        />
        <XAxis formatTick={(v) => `${v}%`} />
        <YAxis formatValue={(v) => `${v}%`} />
        <ChartTooltip showCrosshair={false} showDatePill={false} title={(row) => String(row.name)} />
      </ScatterChart>
    </div>
  );
}
