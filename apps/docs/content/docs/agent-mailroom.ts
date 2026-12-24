import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: ["Review messages by destination and redirect uncertain assignments."],
  usage: {
    imports: 'import { AgentMailroom } from "@/components/ui/agent-mailroom"',
    code: "<AgentMailroom title={title} requests={requests} teams={teams} review={review} threshold={threshold} onAssign={onAssign} />",
  },
  examples: [],
  api: [
    {
      name: "AgentMailroom",
      props: [
        {
          name: "title",
          type: "string",
          required: true,
        },
        {
          name: "requests",
          type: "readonly { id: string; label: string; channel: string; destination: string; score: number; reason: string; }[]",
          required: true,
        },
        {
          name: "teams",
          type: "readonly string[]",
          required: true,
        },
        {
          name: "review",
          type: "string",
          required: true,
        },
        {
          name: "threshold",
          type: "number",
          required: true,
        },
        {
          name: "onAssign",
          type: "(id: string, team: string) => void",
          required: true,
        },
        { name: "class", type: "string", description: "Classes for the root element." },
      ],
    },
  ],
} satisfies ComponentDoc;
