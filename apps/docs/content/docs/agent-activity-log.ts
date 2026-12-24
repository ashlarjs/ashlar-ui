import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: ["Follow nested agent events and filter the activity log by owner."],
  usage: {
    imports: 'import { AgentActivityLog } from "@/components/ui/agent-activity-log"',
    code: "<AgentActivityLog title={title} events={events} all={all} />",
  },
  examples: [],
  api: [
    {
      name: "AgentActivityLog",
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
