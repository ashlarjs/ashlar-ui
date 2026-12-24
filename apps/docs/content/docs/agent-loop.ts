import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: ["Inspect revisited stages and replay each iteration."],
  usage: {
    imports: 'import { AgentLoop } from "@/components/ui/agent-loop"',
    code: "<AgentLoop title={title} events={events} all={all} />",
  },
  examples: [],
  api: [
    {
      name: "AgentLoop",
      props: [
        {
          name: "title",
          type: "string",
          required: true,
        },
        {
          name: "events",
          type: "readonly { id: string; label: string; owner: string; time: string; body: string; parent?: string; recipient?: string; tag?: string; }[]",
          required: true,
        },
        {
          name: "all",
          type: "string",
          required: true,
        },
        { name: "class", type: "string", description: "Classes for the root element." },
      ],
    },
  ],
} satisfies ComponentDoc;
