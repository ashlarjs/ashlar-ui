import { RadialChart } from "@ashlar-ui/ui/components/charts/radial-chart";

const hours = [8, 9, 10, 11, 12, 13, 14, 15, 16, 17].map((h, i) => ({
  name: `${h}:00`,
  value: Math.round(900 + Math.abs(Math.sin(i * 0.8)) * 2400 + (i === 1 || i === 8 ? 1800 : 0)),
}));

export default function RadialChartDemo() {
  return (
    <div class="w-80 max-w-full">
      <RadialChart data={hours} aria-label="Fills by hour of the trading day" formatValue={(v) => `${v.toLocaleString("en-US")} fills`} />
    </div>
  );
}
