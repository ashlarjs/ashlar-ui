import { SunburstChart } from "@ashlar-ui/ui/components/charts/sunburst-chart";

const book = {
  name: "Book",
  children: [
    {
      name: "Equities",
      children: [
        { name: "Technology", children: [{ name: "Semis", value: 120 }, { name: "Software", value: 95 }] },
        { name: "Financials", value: 80 },
        { name: "Health", value: 60 },
      ],
    },
    {
      name: "Rates",
      children: [{ name: "2Y", value: 70 }, { name: "10Y", value: 110 }, { name: "30Y", value: 40 }],
    },
    { name: "Commodities", children: [{ name: "Energy", value: 65 }, { name: "Metals", value: 45 }] },
    { name: "FX", children: [{ name: "Majors", value: 55 }, { name: "EM", value: 25 }] },
  ],
};

export default function SunburstChartDemo() {
  return (
    <div class="w-80 max-w-full">
      <SunburstChart data={book} aria-label="Book exposure by asset class, sector and instrument, in millions" formatValue={(v) => `$${v}M`} />
    </div>
  );
}
