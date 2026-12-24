import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: ["Step through calls, replies and retries between participants."],
  usage: {
    imports: 'import { AgentSequence } from "@/components/ui/agent-sequence"',
    code: "<AgentSequence title={title} actors={actors} events={events} />",
  },
  examples: [
    {
      id: "untrusted-content",
      title: "Untrusted content",
      description: "Trace where untrusted content travels and where it is blocked.",
    },
  ],
  api: [
    {
      name: "AgentSequence",
      props: [
        {
          name: "title",
          type: "string",
          required: true,
        },
        {
          name: "actors",
          type: "readonly string[]",
          required: true,
        },
        {
          name: "events",
          type: "readonly Event[]",
          required: true,
        },
        { name: "class", type: "string", description: "Classes for the root element." },
      ],
    },
    {
      name: "Event",
      props: [
        {
          name: "from",
          type: "string",
          required: true,
        },
        {
          name: "to",
          type: "string",
          required: true,
        },
        {
          name: "label",
          type: "string",
          required: true,
        },
        {
          name: "detail",
          type: "string",
          required: true,
        },
        {
          name: "reply",
          type: "boolean",
        },
        {
          name: "blocked",
          type: "boolean",
        },
        {
          name: "untrusted",
          type: "boolean",
        },
      ],
    },
  ],
} satisfies ComponentDoc;
