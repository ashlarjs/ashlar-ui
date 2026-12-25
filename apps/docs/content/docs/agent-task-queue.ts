import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: [
    "Review the active task and move queued work forward without moving the running item.",
  ],
  usage: {
    imports: 'import { AgentTaskQueue } from "@/components/ui/agent-task-queue"',
    code: "<AgentTaskQueue title={title} jobs={jobs} move={move} onMove={onMove} />",
  },
  examples: [],
  api: [
    {
      name: "AgentTaskQueue",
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
          name: "move",
          type: "string",
          required: true,
        },
        {
          name: "onMove",
          type: "(from: number, to: number) => void",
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
