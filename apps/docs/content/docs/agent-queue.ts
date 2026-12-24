import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: ["Compare queue depth with current and completed assignments."],
  usage: {
    imports: 'import { AgentQueue } from "@/components/ui/agent-queue"',
    code: "<AgentQueue title={title} jobs={jobs} depth={depth} depthLabel={depthLabel} />",
  },
  examples: [],
  api: [
    {
      name: "AgentQueue",
      props: [
        {
          name: "title",
          type: "string",
          required: true,
        },
        {
          name: "jobs",
          type: "readonly Job[]",
          required: true,
        },
        {
          name: "depth",
          type: "readonly number[]",
          required: true,
        },
        {
          name: "depthLabel",
          type: "string",
          required: true,
        },
        { name: "class", type: "string", description: "Classes for the root element." },
      ],
    },
    {
      name: "Job",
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
          name: "status",
          type: "string",
          required: true,
        },
        {
          name: "detail",
          type: "string",
        },
        {
          name: "owner",
          type: "string",
        },
        {
          name: "progress",
          type: "number",
        },
        {
          name: "priority",
          type: "number",
        },
        {
          name: "steps",
          type: "readonly string[]",
        },
        {
          name: "actions",
          type: "readonly Action[]",
        },
      ],
    },
  ],
} satisfies ComponentDoc;
