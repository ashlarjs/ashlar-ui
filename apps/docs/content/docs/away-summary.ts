import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: ["Summarize outcomes since the last visit and return to individual tasks."],
  usage: {
    imports: 'import { AwaySummary } from "@/components/ui/away-summary"',
    code: "<AwaySummary title={title} jobs={jobs} period={period} />",
  },
  examples: [],
  api: [
    {
      name: "AwaySummary",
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
          name: "period",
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
