import { FunnelChart } from "@ashlar-ui/ui/components/charts/funnel-chart";

const orders = [
  { name: "Signals generated", value: 12_400 },
  { name: "Passed risk checks", value: 8_950 },
  { name: "Orders sent", value: 7_210 },
  { name: "Partially filled", value: 6_030 },
  { name: "Fully filled", value: 5_480 },
];

export default function FunnelChartDemo() {
  return (
    <div class="w-[36rem] max-w-full">
      <FunnelChart data={orders} aria-label="From signals to fills this week" />
    </div>
  );
}
