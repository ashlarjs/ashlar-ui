import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: [
    "Follow nested agent events and filter the activity log by owner.",
    "Inspect revisions, authors, tags and parent links.",
    "Read messages by sender and reply to one.",
  ],
  usage: {
    imports: 'import { AgentActivityLog } from "@/components/ui/agent-activity-log"',
    code: "<AgentActivityLog title={title} events={events} all={all} />",
  },
  examples: [
    {
      id: "counts",
      title: "Repeated stages",
      description: "`counts` totals how often each stage ran, for loops that revisit a step.",
    },
    {
      id: "replies",
      title: "Replies",
      description: "`reply` and `onReply` add a reply box to every event.",
    },
  ],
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
        {
          name: "counts",
          type: "boolean",
          description: "Totals how often each label occurs.",
        },
        {
          name: "reply",
          type: "string",
          description: "Label of the reply box and its button.",
        },
        {
          name: "onReply",
          type: "(id: string, text: string) => void",
          description: "Adds a reply box to every event.",
        },
        { name: "class", type: "string", description: "Classes for the root element." },
      ],
    },
  ],
} satisfies ComponentDoc;
