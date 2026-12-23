import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: ["Balance scheduled tasks against the available capacity of each session."],
  usage: {
    imports: 'import { ScheduledRuns } from "@/components/ui/scheduled-runs"',
    code: "<ScheduledRuns sessions={sessions} tasks={tasks} labels={labels} />",
  },
  examples: [],
  api: [
    {
      name: "ScheduledRuns",
      props: [
        {
          name: "sessions",
          type: "RunSession[]",
          required: true,
        },
        {
          name: "tasks",
          type: "RunTask[]",
          required: true,
        },
        {
          name: "selectedTaskId",
          type: "string | null",
        },
        {
          name: "onSelectTask",
          type: "(taskId: string | null) => void",
        },
        {
          name: "onRemoveTask",
          type: "(taskId: string) => void",
        },
        {
          name: "labels",
          type: "ScheduledRunsLabels",
          required: true,
        },
        {
          name: "class",
          type: "string",
        },
      ],
    },
    {
      name: "RunSession",
      props: [
        {
          name: "id",
          type: "string",
          required: true,
        },
        {
          name: "dayLabel",
          type: "string",
          required: true,
        },
        {
          name: "slotLabel",
          type: "string",
          required: true,
        },
        {
          name: "capacity",
          type: "number",
          required: true,
        },
      ],
    },
    {
      name: "RunTask",
      props: [
        {
          name: "id",
          type: "string",
          required: true,
        },
        {
          name: "title",
          type: "string",
          required: true,
        },
        {
          name: "units",
          type: "number",
          required: true,
        },
        {
          name: "priority",
          type: "RunPriority",
        },
      ],
    },
    {
      name: "ScheduledRunsLabels",
      props: [
        {
          name: "title",
          type: "string",
          required: true,
        },
        {
          name: "unit",
          type: "string",
          required: true,
        },
        {
          name: "freeLabel",
          type: "string",
          required: true,
        },
        {
          name: "fullLabel",
          type: "string",
          required: true,
        },
        {
          name: "splitsLabel",
          type: "string",
          required: true,
        },
        {
          name: "overflowTitle",
          type: "string",
          required: true,
        },
        {
          name: "emptySession",
          type: "string",
          required: true,
        },
        {
          name: "removeAria",
          type: "string",
          required: true,
        },
        {
          name: "closeAria",
          type: "string",
          required: true,
        },
      ],
    },
  ],
} satisfies ComponentDoc;
