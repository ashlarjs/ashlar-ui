import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: [
    "Inspect the time spent working, using tools or waiting.",
    "Review the duration of each milestone in a run.",
  ],
  usage: {
    imports: 'import { AgentTimeSplit } from "@/components/ui/agent-time-split"',
    code: "<AgentTimeSplit title={title} steps={steps} format={format} />",
  },
  examples: [],
  api: [
    {
      name: "AgentTimeSplit",
      props: [
        {
          name: "title",
          type: "string",
          required: true,
        },
        {
          name: "steps",
          type: "readonly Part[]",
          required: true,
        },
        {
          name: "format",
          type: "(n: number) => string",
          required: true,
        },
        { name: "class", type: "string", description: "Classes for the root element." },
      ],
    },
    {
      name: "Part",
      props: [
        {
          name: "id",
          type: "string",
          required: true,
        },
        {
          name: "label",
          type: "string",
          required: true,
        },
        {
          name: "value",
          type: "number",
          required: true,
        },
        {
          name: "detail",
          type: "string",
        },
      ],
    },
  ],
} satisfies ComponentDoc;
