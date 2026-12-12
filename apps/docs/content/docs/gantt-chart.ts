import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: [
    "Planning work over weeks or months: a strategy roll-out, a migration",
    "Showing progress and milestones against today",
  ],
  whenNotToUse: [
    "Dependencies are the main story: use a diagram",
    "Hundreds of tasks: use a table with dates",
  ],
  accessibility: [
    "The chart is a focusable `group`; Up and Down (or Left and Right) move through tasks, Home and End go to the ends",
    "Each keyboard move reads the task's name, dates and progress",
    "Milestones are diamonds and tasks are bars, and both have text in the tooltip",
  ],
  usage: {
    imports: 'import { GanttChart } from "@/components/ui/charts/gantt-chart"',
    code: '<GanttChart tasks={tasks} today={new Date()} aria-label="Roll-out plan" />',
  },
  examples: [],
  api: [
    {
      name: "GanttChart",
      props: [
        {
          name: "tasks",
          type: "{ id; name; start; end; group?; progress?; milestone? }[]",
          description: "",
          required: true,
        },
        {
          name: "today",
          type: "Date",
          description: "Draws a line at this date.",
        },
        {
          name: "rowHeight",
          type: "number",
          description: "",
          default: "32",
        },
        {
          name: "labelWidth",
          type: "number",
          description: "Width of the task-name column.",
          default: "160",
        },
        {
          name: "aria-label",
          type: "string",
          description: "",
        },
      ],
    },
  ],
} satisfies ComponentDoc;
