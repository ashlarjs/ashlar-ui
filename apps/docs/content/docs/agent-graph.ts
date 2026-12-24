import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: [
    "Follow live calls between an agent and its tools.",
    "Explore memory sources around a central agent.",
  ],
  usage: {
    imports: 'import { AgentGraph } from "@/components/ui/agent-graph"',
    code: "<AgentGraph title={title} agent={agent} items={items} />",
  },
  examples: [
    {
      id: "memory-sources",
      title: "Memory sources",
      description: "The same graph for the sources around an agent's memory.",
    },
  ],
  api: [
    {
      name: "AgentGraph",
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
