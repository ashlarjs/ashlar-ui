import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: ["Compare retrieval scores with final rankings and adjust the cutoff."],
  usage: {
    imports: 'import { RerankList } from "@/components/ui/rerank-list"',
    code: "<RerankList title={title} items={items} threshold={threshold} onChange={onChange} cutoff={cutoff} />",
  },
  examples: [],
  api: [
    {
      name: "RerankList",
      props: [
        {
          name: "title",
          type: "string",
          required: true,
        },
        {
          name: "items",
          type: "readonly { label: string; similarity: number; relevance: number; excerpt: string }[]",
          required: true,
        },
        {
          name: "threshold",
          type: "number",
          required: true,
        },
        {
          name: "onChange",
          type: "(n: number) => void",
          required: true,
        },
        {
          name: "cutoff",
          type: "string",
          required: true,
        },
        { name: "class", type: "string", description: "Classes for the root element." },
      ],
    },
  ],
} satisfies ComponentDoc;
