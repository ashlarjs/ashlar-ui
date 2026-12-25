import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: ["Follow a live sequence of steps with expandable substeps and approvals."],
  usage: {
    imports: 'import { AgentTrail } from "@/components/ui/agent-trail"',
    code: "<AgentTrail title={title} jobs={jobs} steps={steps} />",
  },
  examples: [],
  api: [
    {
      name: "AgentTrail",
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
          name: "steps",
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
