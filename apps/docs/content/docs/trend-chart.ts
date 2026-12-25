import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: ["Compare two periods as lines, columns or an area plot."],
  usage: {
    imports: 'import { TrendChart } from "@/components/ui/trend-chart"',
    code: "<TrendChart title={title} data={data} format={format} mode={mode} />",
  },
  examples: [],
  api: [
    {
      name: "TrendChart",
      props: [
        { name: "title", type: "string", required: true },
        { name: "headline", type: "string" },
        { name: "delta", type: "string" },
        { name: "tone", type: '"up" | "down"' },
        { name: "caption", type: "string" },
        { name: "previousLabel", type: "string" },
        { name: "data", type: "readonly Point[]", required: true },
        { name: "format", type: "(n: number) => string", required: true },
        { name: "mode", type: '"area" | "bars" | "line" | "sparkline"', required: true },
        { name: "class", type: "string", description: "Classes for the root element." },
      ],
    },
    {
      name: "Point",
      props: [
        { name: "label", type: "string", required: true },
        { name: "value", type: "number", required: true },
        { name: "previous", type: "number" },
      ],
    },
  ],
} satisfies ComponentDoc;
