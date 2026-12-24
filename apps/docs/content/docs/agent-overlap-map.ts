import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: ["Rank shared work by urgency and inspect the agents involved in each conflict."],
  usage: {
    imports: 'import { AgentOverlapMap } from "@/components/ui/agent-overlap-map"',
    code: "<AgentOverlapMap title={title} agents={agents} conflicts={conflicts} />",
  },
  examples: [],
  api: [
    {
      name: "AgentOverlapMap",
      props: [
        {
          name: "title",
          type: "string",
          required: true,
        },
        {
          name: "agents",
          type: "readonly DiagramNode[]",
          required: true,
        },
        {
          name: "conflicts",
          type: "readonly { id: string; label: string; owners: readonly string[]; priority: number; detail: string; }[]",
          required: true,
        },
        { name: "class", type: "string", description: "Classes for the root element." },
      ],
    },
  ],
  accessibility: ["Tab to a node and press Enter or Space to inspect its connections."],
} satisfies ComponentDoc;
