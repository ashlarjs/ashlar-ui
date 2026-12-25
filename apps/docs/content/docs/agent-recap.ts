import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: ["Review activity peaks and open the relevant jobs for a time interval."],
  usage: {
    imports: 'import { AgentRecap } from "@/components/ui/agent-recap"',
    code: "<AgentRecap title={title} jobs={jobs} period={period} events={events} />",
  },
  examples: [
    {
      id: "without-chart",
      title: "Without the activity chart",
      description: "Leave out `events` to list the jobs by status only.",
    },
  ],
  api: [
    {
      name: "AgentRecap",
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
        {
          name: "events",
          type: "readonly { label: string; ids: string[] }[]",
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
