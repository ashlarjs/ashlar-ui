import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: ["Rank priced calls and inspect their contribution to the cumulative total."],
  usage: {
    imports: 'import { CostWaterfall } from "@/components/ui/cost-waterfall"',
    code: "<CostWaterfall title={title} items={items} format={format} />",
  },
  examples: [],
  api: [
    {
      name: "CostWaterfall",
      props: [
        {
          name: "title",
          type: "string",
          required: true,
        },
        {
          name: "items",
          type: "readonly { id: string; label: string; amount: number; detail?: string }[]",
          required: true,
        },
        {
          name: "format",
          type: "(amount: number) => string",
          required: true,
        },
        { name: "class", type: "string", description: "Classes for the root element." },
      ],
    },
  ],
} satisfies ComponentDoc;
