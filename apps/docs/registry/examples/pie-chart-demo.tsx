import { PieChart } from "@ashlar-ui/ui/components/charts/pie-chart";

const allocation = [
  { name: "Equities", value: 412_000 },
  { name: "Fixed income", value: 238_000 },
  { name: "Commodities", value: 96_000 },
  { name: "FX", value: 74_000 },
  { name: "Cash", value: 52_000 },
];

const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", notation: "compact", maximumFractionDigits: 1 });

export default function PieChartDemo() {
  return (
    <div class="w-80 max-w-full">
      <PieChart data={allocation} aria-label="Portfolio allocation by asset class" formatValue={(v) => usd.format(v)} centerCaption="Portfolio" />
    </div>
  );
}
