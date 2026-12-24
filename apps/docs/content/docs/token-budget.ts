import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: ["Compare run sizes against a token ceiling and inspect the average."],
  usage: {
    imports: 'import { TokenBudget } from "@/components/ui/token-budget"',
    code: "<TokenBudget title={title} data={data} format={format} limit={limit} meanLabel={meanLabel} />",
  },
  examples: [],
  api: [
    {
      name: "TokenBudget",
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
          name: "limit",
          type: "number",
          required: true,
        },
        {
          name: "meanLabel",
          type: "string",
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
          name: "series",
          type: "number",
        },
      ],
    },
  ],
} satisfies ComponentDoc;
