import { KpiChart } from "@ashlar-ui/ui/components/kpi-chart";
const samples = [
  [20, 16, 12, 7],
  [25, 19, 10, 6],
  [23, 25, 15, 8],
  [28, 23, 13, 10],
  [37, 28, 18, 9],
  [34, 26, 17, 13],
  [42, 31, 21, 14],
];
export default function Demo() {
  return (
    <div class="mx-auto w-full min-w-0 max-w-lg">
      <KpiChart
        title="Weekly imports"
        caption="By source · 1–7 June"
        headline={String(samples.flat().reduce((a, b) => a + b))}
        data={samples.map((others, i) => ({
          label: i + 1 + " Jun",
          value: others.reduce((a, b) => a + b),
          others,
        }))}
        series={["PDF", "Image", "Text", "Document"]}
        format={(n) => n.toLocaleString("en")}
      />
    </div>
  );
}
