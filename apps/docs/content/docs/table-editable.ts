import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: [
    "Small spreadsheets inside a product: a launch checklist, a guest list, budget lines",
    "People add, rename, move and delete columns as well as rows",
    "Saving each cell as it commits through `onCellEdit`",
  ],
  whenNotToUse: [
    "Rows that only need reading, sorting or selecting: use [Table](/docs/table)",
    "Validated forms with required fields and error messages per value: use a form",
    "Formulas, merged cells or thousands of columns: use a dedicated spreadsheet",
  ],
  accessibility: [
    'The body has `role="grid"`; cells use a roving `tabindex`, so the grid is one tab stop and arrow keys move between cells',
    'Enter, F2 or typing starts an edit in a labelled input ("Task, row 3"); Enter and Tab commit and move, Esc cancels',
    'Row and column handles are named menu buttons ("Row 2 options", "Owner column options") that open on Enter or Space',
    'The + pills are buttons with names like "Insert row below row 2" and show on keyboard focus as well as hover',
  ],
  usage: {
    imports: `import { EditableTable } from "@/components/ui/table-editable"`,
    code: `<EditableTable
  aria-label="Tasks"
  defaultColumns={[{ key: "task", header: "Task", grow: true }]}
  defaultRows={[{ id: "t1", task: "Draft the launch email" }]}
/>`,
  },
  examples: [
    {
      id: "read-only",
      title: "Read Only",
      description: "Use when people should browse the data but not change it.",
    },
    {
      id: "cell-edit",
      title: "Cell Edit Callback",
      description:
        "Use when you save each edit as it commits instead of holding every row in state.",
    },
    {
      id: "create-row",
      title: "Custom New Rows",
      description:
        "Use when new rows or columns need ids or defaults from your own data.",
    },
  ],
  notes: [
    {
      title: "Keyboard",
      body: "Cells use a roving focus, so the body is one tab stop and arrow keys walk the cells. Enter, F2 or just typing edits a cell; Enter / Tab commit and move, Esc cancels, Backspace / Delete clears. On a header, Enter renames and Alt + ← / → moves the column.",
    },
    {
      title: "Related",
      body: "Built on [Table](/docs/table). See also [Table Async](/docs/table-async).",
    },
  ],
  api: [
    {
      name: "EditableTable",
      description:
        "Editable grid on the virtualized Table core. It also passes `aria-label`, `height`, `headerHeight`, `overscan`, `selectable` and the selection props, `resizable`, `minColumnWidth`, `onColumnResize`, `animateLayout`, `emptyState`, `variant`, `labels` and `class` through to Table.",
      extends: "Table",
      extendsHref: "/docs/table",
      props: [
        {
          name: "rows",
          type: "readonly EditableRow[]",
          description: "Controlled rows.",
        },
        {
          name: "defaultRows",
          type: "readonly EditableRow[]",
          default: "[]",
          description: "Initial rows when uncontrolled.",
        },
        {
          name: "onRowsChange",
          type: "(rows: EditableRow[]) => void",
          description: "Called after any edit, insert or delete.",
        },
        {
          name: "columns",
          type: "readonly EditableColumn[]",
          description: "Controlled columns.",
        },
        {
          name: "defaultColumns",
          type: "readonly EditableColumn[]",
          default: "[]",
          description: "Initial columns when uncontrolled.",
        },
        {
          name: "onColumnsChange",
          type: "(columns: EditableColumn[]) => void",
          description:
            "Called after a column is added, renamed, moved or deleted.",
        },
        {
          name: "onCellEdit",
          type: "(rowId: string, columnKey: string, value: EditableValue) => void",
          description: "Called when a cell edit commits.",
        },
        {
          name: "createRow",
          type: "(columns: readonly EditableColumn[]) => EditableRow",
          description:
            "Build the row the + pills, menus and new-row band insert; defaults to an id and empty cells.",
        },
        {
          name: "createColumn",
          type: "(columns: readonly EditableColumn[]) => EditableColumn",
          description: "Build a new column; defaults to “Column N”.",
        },
        {
          name: "showAddRow",
          type: "boolean",
          default: "true",
          description: "Show the “New row” band under the last row.",
        },
        {
          name: "readOnly",
          type: "boolean",
          default: "false",
          description:
            "Turn off editing, the row and column menus, the insert pills and the new-row band. Keyboard navigation stays.",
        },
        {
          name: "reorderable",
          type: "boolean",
          default: "true",
          description: "Drag headers to reorder (off when `readOnly`).",
        },
        {
          name: "rowHeight",
          type: "number",
          default: "40",
          description: "Row height in px.",
        },
        {
          name: "editableLabels",
          type: "Partial<EditableTableLabels>",
          description:
            "Words for the row and column menus, insert pills, cell inputs and the new-row band; English by default.",
        },
        {
          name: "ref",
          type: "TableHandle | ((handle: TableHandle) => void)",
          description: "Same handle as Table.",
        },
      ],
    },
    {
      name: "EditableColumn",
      description: "Type of each entry in `columns`.",
      props: [
        {
          name: "key",
          type: "string",
          required: true,
          description: "Property read from each row.",
        },
        {
          name: "header",
          type: "string",
          required: true,
          description: "Header label (renamable).",
        },
        {
          name: "width",
          type: "number",
          description: "Width in px.",
        },
        {
          name: "minWidth",
          type: "number",
          description: "Resize floor.",
        },
        {
          name: "grow",
          type: "boolean",
          description: "Soak up leftover width.",
        },
        {
          name: "align",
          type: `"left" | "center" | "right"`,
          description: "Cell alignment.",
        },
        {
          name: "type",
          type: `"text" | "number"`,
          default: `"text"`,
          description: "`number` right-aligns and stores numbers.",
        },
        {
          name: "placeholder",
          type: "string",
          description: "Shown in empty cells.",
        },
      ],
    },
    {
      name: "EditableRow",
      description:
        "`{ id: string; [key: string]: string | number | null | undefined }`.",
      props: [],
    },
  ],
} satisfies ComponentDoc;
