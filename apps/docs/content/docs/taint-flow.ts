import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: ["Inspect the propagation of untrusted content and the points where it is blocked."],
  usage: {
    imports: 'import { TaintFlow } from "@/components/ui/taint-flow"',
    code: "<TaintFlow title={title} actors={actors} events={events} />",
  },
  examples: [],
  api: [
    {
      name: "TaintFlow",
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
