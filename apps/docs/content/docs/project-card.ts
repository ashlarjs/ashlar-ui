import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: ["Filter project tasks by owner and update their status."],
  usage: {
    imports: 'import { ProjectCard } from "@/components/ui/project-card"',
    code: "<ProjectCard title={title} jobs={jobs} all={all} done={done} statuses={statuses} onStatus={onStatus} />",
  },
  examples: [],
  api: [
    {
      name: "ProjectCard",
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
          name: "all",
          type: "string",
          required: true,
        },
        {
          name: "done",
          type: "string",
          required: true,
        },
        {
          name: "statuses",
          type: "readonly string[]",
          required: true,
        },
        {
          name: "onStatus",
          type: "(id: string, status: string) => void",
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
