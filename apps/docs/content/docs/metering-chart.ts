import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: ["Track metered usage by day with a running total and an optional live indicator."],
  usage: {
    imports: 'import { MeteringChart } from "@/components/ui/metering-chart"',
    code: "<MeteringChart title={title} data={data} format={format} />",
  },
  examples: [],
  api: [
    {
      name: "MeteringChart",
      props: [
        {
          name: "title",
          type: "string",
          required: true,
        },
        {
          name: "data",
          type: "readonly Point[]",
          required: true,
        },
        {
          name: "format",
          type: "(n: number) => string",
          required: true,
        },
        {
          name: "liveLabel",
          type: "string",
        },
        { name: "class", type: "string", description: "Classes for the root element." },
      ],
    },
    {
      name: "Point",
      props: [
        {
          name: "label",
          type: "string",
          required: true,
        },
        {
          name: "value",
          type: "number",
          required: true,
        },
      ],
    },
  ],
} satisfies ComponentDoc;
