import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: ["Step through an issue queue and inspect the selected issue and owner."],
  usage: {
    imports: 'import { AgentIssueStack } from "@/components/ui/agent-issue-stack"',
    code: "<AgentIssueStack title={title} jobs={jobs} previous={previous} next={next} priority={priority} />",
  },
  examples: [],
  api: [
    {
      name: "AgentIssueStack",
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
          name: "previous",
          type: "string",
          required: true,
        },
        {
          name: "next",
          type: "string",
          required: true,
        },
        {
          name: "priority",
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
