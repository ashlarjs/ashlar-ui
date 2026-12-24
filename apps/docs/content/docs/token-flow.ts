import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: ["Compare token volume and cost along each route through a model."],
  usage: {
    imports: 'import { TokenFlow } from "@/components/ui/token-flow"',
    code: "<TokenFlow title={title} nodes={nodes} flows={flows} format={format} />",
  },
  examples: [],
  api: [
    {
      name: "TokenFlow",
      props: [
        {
          name: "title",
          type: "string",
          required: true,
        },
        {
          name: "nodes",
          type: "readonly DiagramNode[]",
          required: true,
        },
        {
          name: "flows",
          type: "readonly { from: string; to: string; tokens: number; cost: number }[]",
          required: true,
        },
        {
          name: "format",
          type: "(tokens: number, cost: number) => string",
          required: true,
        },
        { name: "class", type: "string", description: "Classes for the root element." },
      ],
    },
  ],
  accessibility: ["Tab to a node and press Enter or Space to inspect its connections."],
} satisfies ComponentDoc;
