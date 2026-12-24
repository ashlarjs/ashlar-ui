import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: ["Scan parallel worker states and open a cell to retry or inspect a result."],
  usage: {
    imports: 'import { FanOutGrid } from "@/components/ui/fan-out-grid"',
    code: "<FanOutGrid title={title} jobs={jobs} />",
  },
  examples: [],
  api: [
    {
      name: "FanOutGrid",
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
