import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: ["Follow intersecting routes and locate each active stop."],
  usage: {
    imports: 'import { AgentMetroMap } from "@/components/ui/agent-metro-map"',
    code: "<AgentMetroMap title={title} stops={stops} routes={routes} />",
  },
  examples: [],
  api: [
    {
      name: "AgentMetroMap",
      props: [
        {
          name: "title",
          type: "string",
          required: true,
        },
        {
          name: "stops",
          type: "readonly DiagramNode[]",
          required: true,
        },
        {
          name: "routes",
          type: "readonly { label: string; stops: readonly string[]; current?: string }[]",
          required: true,
        },
        { name: "class", type: "string", description: "Classes for the root element." },
      ],
    },
  ],
  accessibility: ["Tab to a node and press Enter or Space to inspect its connections."],
} satisfies ComponentDoc;
