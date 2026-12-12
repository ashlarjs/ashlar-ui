import { PieChart } from "@ashlar-ui/ui/components/charts/pie-chart";

const venues = [
  { name: "Lit exchanges", value: 46 },
  { name: "Dark pools", value: 21 },
  { name: "Internalised", value: 18 },
  { name: "Auctions", value: 15 },
];

export default function SolidPie() {
  return (
    <div class="w-72 max-w-full">
      <PieChart data={venues} innerRadius={0} aria-label="Order flow by venue" formatValue={(v) => `${v}%`} />
    </div>
  );
}
