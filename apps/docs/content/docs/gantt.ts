import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: [
    "Plans with durations and an order: projects, launches, roadmaps.",
    "Seeing what depends on what, and what slips when one task moves.",
  ],
  whenNotToUse: [
    "Meetings and bookings at times of day: use an event calendar.",
    "Work without dates that moves through stages: use a kanban board.",
  ],
  accessibility: [
    "Bars are buttons named with the task, its dates, length and progress; Enter opens them through onTaskClick.",
    "Alt and Left or Right move the focused task a day; with Shift they change when it ends. Each change is announced and focus stays on the bar.",
    "Parent rows have a button that folds their children away, with aria-expanded.",
    "The divider between the list and the timeline is a separator that Left and Right resize.",
  ],
  usage: {
    imports: `import { Gantt } from "@/components/ui/gantt"`,
    code: `<Gantt tasks={tasks()} onTasksChange={setTasks} />`,
  },
  examples: [{ id: "roadmap", title: "Roadmap", description: "Read-only, by quarter, with a milestone." }],
  keyboard: [
    { keys: "Enter", action: "Open the focused task" },
    { keys: "Alt + ← →", action: "Move the task a day" },
    { keys: "Alt + Shift + ← →", action: "End the task a day earlier or later" },
    { keys: "← →", action: "On the divider: narrow or widen the task list" },
    { keys: "Esc", action: "Cancel a drag" },
  ],
  api: [
    {
      name: "Gantt",
      props: [
        { name: "tasks", type: "T[]", description: "Each with id, name, start and end, and optional progress (0–1), parentId, dependencies, color and milestone." },
        { name: "defaultTasks", type: "T[]" },
        { name: "onTasksChange", type: "(tasks: T[]) => void", description: "The whole list after a move or resize." },
        { name: "onTaskChange", type: "(change: GanttTaskChange<T>) => void", description: "The single change: the task as it was and its new start and end." },
        { name: "onTaskClick", type: "(task: T, element: HTMLElement) => void" },
        { name: "zoom", type: '"day" | "week" | "month" | "quarter"' },
        { name: "defaultZoom", type: "GanttZoom", default: '"week"' },
        { name: "onZoomChange", type: "(zoom: GanttZoom) => void" },
        { name: "zooms", type: "GanttZoom[]", default: "all four", description: "Zoom levels in the toolbar." },
        { name: "scrollTo", type: '"today" | "start"', default: '"today"', description: "Where the timeline opens: around today, or at the first task." },
        { name: "defaultListWidth", type: "number", default: "260", description: "Width of the task list in px." },
        { name: "rowHeight", type: "number", default: "36" },
        { name: "weekStartsOn", type: "number", default: "1", description: "Where week ticks fall, 0 = Sunday." },
        { name: "locale", type: "string" },
        { name: "readOnly", type: "boolean" },
        { name: "listTitle", type: "JSX.Element", default: '"Task"' },
        { name: "toolbarStart", type: "JSX.Element", description: "Extra controls at the start of the toolbar." },
        { name: "label", type: "string", default: '"Gantt chart"' },
      ],
      dataAttributes: [
        { name: "data-zoom", description: "On the root: the current zoom." },
        { name: "data-dragging", description: "On the scroller while a bar is dragged, and on that bar." },
      ],
    },
  ],
} satisfies ComponentDoc;
