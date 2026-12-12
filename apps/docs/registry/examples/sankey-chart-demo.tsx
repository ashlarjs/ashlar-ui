import { SankeyChart } from "@ashlar-ui/ui/components/charts/sankey-chart";

const nodes = [
  { id: "main", label: "Main account" },
  { id: "margin", label: "Margin account" },
  { id: "equities", label: "Equities" },
  { id: "futures", label: "Futures" },
  { id: "options", label: "Options" },
  { id: "us", label: "US" },
  { id: "eu", label: "Europe" },
  { id: "asia", label: "Asia" },
];

const links = [
  { source: "main", target: "equities", value: 420 },
  { source: "main", target: "futures", value: 180 },
  { source: "margin", target: "futures", value: 140 },
  { source: "margin", target: "options", value: 90 },
  { source: "equities", target: "us", value: 260 },
  { source: "equities", target: "eu", value: 110 },
  { source: "equities", target: "asia", value: 50 },
  { source: "futures", target: "us", value: 200 },
  { source: "futures", target: "asia", value: 120 },
  { source: "options", target: "us", value: 90 },
];

export default function SankeyChartDemo() {
  return (
    <div class="w-[40rem] max-w-full">
      <SankeyChart nodes={nodes} links={links} aria-label="Capital from accounts into products and regions, in thousands" formatValue={(v) => `$${v}K`} />
    </div>
  );
}
