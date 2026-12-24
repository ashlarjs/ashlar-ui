import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: ["Open a compact live activity panel with caller-controlled actions."],
  usage: {
    imports: 'import { AgentIsland } from "@/components/ui/agent-island"',
    code: "<AgentIsland title={title} job={job} />",
  },
  examples: [],
  api: [
    {
      name: "AgentIsland",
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
