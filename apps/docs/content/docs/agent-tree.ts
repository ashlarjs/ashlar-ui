import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: ["Inspect the cost of a run with collapsible child branches."],
  usage: {
    imports: 'import { AgentTree } from "@/components/ui/agent-tree"',
    code: "<AgentTree title={title} items={items} format={format} fold={fold} expand={expand} />",
  },
  examples: [],
  api: [
    {
      name: "AgentTree",
      props: [
        {
          name: "title",
          type: "string",
          required: true,
        },
        {
          name: "items",
          type: "readonly { id: string; parent?: string; label: string; cost: number; status: string; duration: string; }[]",
          required: true,
        },
        {
          name: "format",
          type: "(sum: number) => string",
          required: true,
        },
        {
          name: "fold",
          type: "string",
          required: true,
        },
        {
          name: "expand",
          type: "string",
          required: true,
        },
        { name: "class", type: "string", description: "Classes for the root element." },
      ],
    },
  ],
  accessibility: ["Tab to a node and press Enter or Space to inspect its connections."],
} satisfies ComponentDoc;
