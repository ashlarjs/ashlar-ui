import { RadarChart } from "@ashlar-ui/ui/components/charts/radar-chart";

const profile = [
  { axis: "Return", core: 8, hedge: 5 },
  { axis: "Sharpe", core: 7, hedge: 6 },
  { axis: "Win rate", core: 6, hedge: 8 },
  { axis: "Drawdown control", core: 5, hedge: 9 },
  { axis: "Liquidity", core: 9, hedge: 6 },
  { axis: "Capacity", core: 7, hedge: 4 },
];

export default function RadarChartDemo() {
  return (
    <div class="w-96 max-w-full">
      <RadarChart
        data={profile}
        max={10}
        series={[
          { dataKey: "core", label: "Core book" },
          { dataKey: "hedge", label: "Hedge book" },
        ]}
        aria-label="Core and hedge books scored out of 10"
        formatValue={(v) => `${v}/10`}
      />
    </div>
  );
}
