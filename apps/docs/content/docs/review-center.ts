import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: ["Review requests by priority and inspect flagged excerpts before taking action."],
  usage: {
    imports: 'import { ReviewCenter } from "@/components/ui/review-center"',
    code: "<ReviewCenter title={title} jobs={jobs} previous={previous} next={next} excerpts={excerpts} />",
  },
  examples: [
    {
      id: "priority",
      title: "Priority queue",
      description: "`priority` labels each job's priority; excerpts are optional.",
    },
  ],
  api: [
    {
      name: "ReviewCenter",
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
          name: "excerpts",
          type: "Record<string, { text: string; flagged: boolean }[]>",
        },
        {
          name: "priority",
          type: "string",
          description: "Label shown before each job's priority.",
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
