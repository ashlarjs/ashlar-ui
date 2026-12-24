import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: ["Follow how each piece of evidence shifts a probability."],
  usage: {
    imports: 'import { BeliefTrail } from "@/components/ui/belief-trail"',
    code: "<BeliefTrail title={title} data={data} format={format} threshold={threshold} />",
  },
  examples: [],
  api: [
    {
      name: "BeliefTrail",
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
          name: "threshold",
          type: "number",
          required: true,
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
        {
          name: "reason",
          type: "string",
          required: true,
        },
      ],
    },
  ],
} satisfies ComponentDoc;
