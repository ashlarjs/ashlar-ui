import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: [
    "Short lists readers put in order, such as priorities or a playlist.",
  ],
  whenNotToUse: [
    "Long lists: use a table with a sort.",
    "Moving items between columns: use a board.",
  ],
  accessibility: [
    "Handles are buttons named after their row and position; Up and Down move the row, Home and End send it to the ends, and focus stays on it.",
    "Each move is announced to screen readers; Undo restores the last order.",
  ],
  usage: {
    imports: `import { SortableStack, SortableStackContent, SortableStackHandle, SortableStackItem } from "@/components/ui/sortable-stack"`,
    code: `<SortableStack label="Tasks" items={tasks()} onItemsChange={setTasks}>
  {(task) => <SortableStackItem id={task.id}>…</SortableStackItem>}
</SortableStack>`,
  },
  examples: [],
  api: [
    {
      name: "SortableStack",
      props: [
        {
          name: "items",
          type: "T[]",
        },
        {
          name: "defaultItems",
          type: "T[]",
        },
        {
          name: "onItemsChange",
          type: "(items: T[]) => void",
        },
        {
          name: "getItemLabel",
          type: "(item: T) => string",
          description:
            "A readable name per row, used in screen-reader announcements.",
          required: true,
        },
        {
          name: "label",
          type: "string",
          default: '"Sortable list"',
          description: "Accessible name of the list.",
        },
        {
          name: "disabled",
          type: "boolean",
        },
        {
          name: "showUndo",
          type: "boolean",
          default: "true",
          description: "Render the Undo pill under the list.",
        },
        {
          name: "footer",
          type: "JSX.Element",
          description:
            "Extra content under the list, inside the stack's context (a custom Undo, counters…).",
        },
      ],
    },
    {
      name: "SortableStackItem",
      props: [],
    },
    {
      name: "SortableStackHandle",
      props: [],
    },
    {
      name: "SortableStackContent",
      props: [],
    },
    {
      name: "SortableStackUndo",
      props: [],
    },
  ],
} satisfies ComponentDoc;
