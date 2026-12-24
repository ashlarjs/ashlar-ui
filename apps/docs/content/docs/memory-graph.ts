import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: ["Explore memory sources around a central agent."],
  usage: {
    imports: 'import { MemoryGraph } from "@/components/ui/memory-graph"',
    code: "<MemoryGraph title={title} agent={agent} items={items} />",
  },
  examples: [],
  api: [
    {
      name: "MemoryGraph",
      props: [
        {
          name: "title",
          type: "string",
          required: true,
        },
        {
          name: "agent",
          type: "DiagramNode",
          required: true,
        },
        {
          name: "items",
          type: "readonly (DiagramNode & {})[]",
          required: true,
        },
        {
          name: "links",
          type: "readonly DiagramEdge[]",
        },
        { name: "class", type: "string", description: "Classes for the root element." },
      ],
    },
  ],
  accessibility: ["Tab to a node and press Enter or Space to inspect its connections."],
} satisfies ComponentDoc;
