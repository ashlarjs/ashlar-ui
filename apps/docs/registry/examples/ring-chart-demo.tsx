import { RingChart } from "@ashlar-ui/ui/components/charts/ring-chart";

const limits = [
  { name: "Gross exposure", value: 72 },
  { name: "Daily loss limit", value: 38 },
  { name: "Margin used", value: 55 },
];

export default function RingChartDemo() {
  return (
    <div class="w-72 max-w-full">
      <RingChart data={limits} aria-label="Risk limits used" />
    </div>
  );
}
