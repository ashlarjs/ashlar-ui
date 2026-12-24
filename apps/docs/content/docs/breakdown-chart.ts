import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: ["Switch measures and inspect the composition of each stacked column."],
  usage: {
    imports: 'import { BreakdownChart } from "@/components/ui/breakdown-chart"',
    code: "<BreakdownChart title={title} measures={measures} segments={segments} groups={groups} format={format} />",
  },
  examples: [],
  api: [
    {
      name: "BreakdownChart",
      props: [
        { name: "title", type: "string", required: true },
        { name: "measures", type: "readonly string[]", required: true },
        { name: "segments", type: "readonly string[]", required: true },
        {
          name: "groups",
          type: "readonly { label: string; values: readonly (readonly number[])[] }[]",
          required: true,
        },
        { name: "format", type: "(n: number) => string", required: true },
        {
          name: "axes",
          type: "{ measure: string; slice: string; segment: string; groups: string; segments: string }",
        },
        { name: "class", type: "string", description: "Classes for the root element." },
      ],
    },
  ],
} satisfies ComponentDoc;
