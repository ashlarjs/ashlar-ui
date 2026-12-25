import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: ["Inspect aligned time series at a shared point."],
  usage: {
    imports: 'import { KpiChart } from "@/components/ui/kpi-chart"',
    code: "<KpiChart title={title} data={data} format={format} series={series} />",
  },
  examples: [],
  api: [
    {
      name: "KpiChart",
      props: [
        { name: "title", type: "string", required: true },
        { name: "headline", type: "string" },
        { name: "delta", type: "string" },
        { name: "tone", type: '"up" | "down"' },
        { name: "caption", type: "string" },
        { name: "data", type: "readonly Point[]", required: true },
        { name: "format", type: "(n: number) => string", required: true },
        { name: "series", type: "readonly string[]", required: true },
        { name: "class", type: "string", description: "Classes for the root element." },
      ],
    },
    {
      name: "Point",
      props: [
        { name: "label", type: "string", required: true },
        { name: "value", type: "number", required: true },
        { name: "others", type: "readonly number[]", required: true },
      ],
    },
  ],
} satisfies ComponentDoc;
