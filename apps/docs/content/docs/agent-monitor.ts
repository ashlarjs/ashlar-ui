import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: ["Inspect elapsed time, spend and completed steps for the current assignment."],
  usage: {
    imports: 'import { AgentMonitor } from "@/components/ui/agent-monitor"',
    code: "<AgentMonitor title={title} job={job} elapsed={elapsed} cost={cost} />",
  },
  examples: [],
  api: [
    {
      name: "AgentMonitor",
      props: [
        {
          name: "title",
          type: "string",
          required: true,
        },
        {
          name: "job",
          type: "Job",
          required: true,
        },
        {
          name: "elapsed",
          type: "string",
          required: true,
        },
        {
          name: "cost",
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
