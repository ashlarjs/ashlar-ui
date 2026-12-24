import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: ["Inspect confidence scores and route uncertain requests for review."],
  usage: {
    imports: 'import { AgentRouter } from "@/components/ui/agent-router"',
    code: "<AgentRouter title={title} requests={requests} teams={teams} review={review} threshold={threshold} onAssign={onAssign} />",
  },
  examples: [
    {
      id: "requests",
      title: "Requests by destination",
      description: "`showRequests` lists each request under the team it goes to.",
    },
  ],
  api: [
    {
      name: "AgentRouter",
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
        {
          name: "showRequests",
          type: "boolean",
          description: "Lists the requests under each destination.",
        },
        { name: "class", type: "string", description: "Classes for the root element." },
      ],
    },
  ],
} satisfies ComponentDoc;
