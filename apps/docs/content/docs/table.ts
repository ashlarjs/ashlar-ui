import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: [
    "Hundreds to tens of thousands of rows that people sort, select, resize or reorder",
    "Operational lists with a pinned identifier column, density toggles and row actions",
    "The base for your own grid: TableEditable and TableAsync build on it",
  ],
  whenNotToUse: [
    "A dozen rows of reference content: use [Simple Table](/docs/simple-table)",
    "Search, filters and pagination around the rows: use [Data Table](/docs/data-table)",
    "Cells people type into: use [Table Editable](/docs/table-editable)",
  ],
  accessibility: [
    'The viewport has `role="table"` (or `grid`) with `aria-rowcount` and `aria-colcount`, and each virtual row carries `aria-rowindex`, so screen readers know where they are in the full list',
    "Sortable headers are buttons with `aria-sort`; each change is announced in a polite live region",
    'Row checkboxes are named "Select row n"; Shift-click selects a range',
    "Resize handles are focusable separators with `aria-valuenow`: ← / → resize, Shift for bigger steps. With `reorderable`, Alt + ← / → moves the focused column",
    "Selected rows darken with a neutral fill, so selection never depends on an accent colour",
    "With `onRowClick`, rows are focusable with one in the Tab order: ↑ / ↓, Home / End and Page Up / Page Down move between rows, and Enter or Space opens the focused row. Each row is described as \"Press Enter to open\" and named by `rowLabel` (or by its cells)",
    "Rows are reused while scrolling, but focus stays with its row: a focused row stays rendered when it scrolls away, and focus follows it to its new element",
  ],
  usage: {
    imports: `import { Table, type TableColumn } from "@/components/ui/table"`,
    code: `<Table
  aria-label="Invoices"
  data={invoices}
  columns={[
    { key: "client", header: "Client", grow: true },
    { key: "total", header: "Total", align: "right", sortable: true },
  ]}
  getRowId={(row) => row.id}
  height={320}
/>`,
  },
  examples: [
    {
      id: "basic",
      title: "Basic",
    },
    {
      id: "pinned",
      title: "Pinned Columns and Compact Density",
      description:
        'Pin identifier columns to the start and row actions to the end, and toggle `size="sm"` for dense operational tables.',
    },
    {
      id: "reorder-rows",
      title: "Reorder Rows",
      description: "Drag a row by its grip, or focus the grip and press Up or Down. Sorting by Due turns it off until the sort is cleared.",
    },
    {
      id: "loading-empty",
      title: "Loading and Empty",
      description:
        "Use while the first rows load or when a filter returns nothing.",
    },
    {
      id: "row-click",
      title: "Row Click and Density",
    },
    {
      id: "plain",
      title: "Plain Header",
      description: "Match the header background to the card surface.",
    },
    {
      id: "scroll-to-index",
      title: "Scroll to Row",
      description:
        "Use to jump to a search hit or a newly added row in a long list.",
    },
  ],
  notes: [
    {
      title: "Scrollbars",
      body: "The table scrolls in a native scroll viewport inside the rounded frame. The header is sticky, so the vertical track runs its full height.",
    },
    {
      title: "Keyboard and selection",
      body: "Sortable headers cycle asc, desc and unsorted while announcing changes in a live status region. Hold Shift and click or drag across checkboxes to select a continuous range. With `reorderable`, Alt + ← / → moves the focused column; with `resizable`, focus a column edge and use ← / → (Shift for bigger steps), or double-click to reset.",
    },
    {
      title: "Related",
      body: "[Table Editable](/docs/table-editable) and [Table Async](/docs/table-async) build on this core.",
    },
  ],
  api: [
    {
      name: "Table",
      description:
        "Virtualized data table rendering horizontal hairline rows with sticky header and optional pinned columns.",
      props: [
        {
          name: "data",
          type: "readonly T[]",
          required: true,
          description: "Rows.",
        },
        {
          name: "columns",
          type: "readonly TableColumn<T>[]",
          required: true,
          description: "Column definitions.",
        },
        {
          name: "getRowId",
          type: "(row: T, index: number) => string",
          description:
            "Stable id per row; keeps selection and animation correct across sorts. Defaults to the index.",
        },
        {
          name: "aria-label",
          type: "string",
          description: "Accessible name.",
        },
        {
          name: "role",
          type: `"table" | "grid"`,
          default: `"table"`,
          description: "`grid` for interactive, spreadsheet-style cells.",
        },
        {
          name: "variant",
          type: `"surface" | "plain"`,
          default: `"surface"`,
          description:
            "`surface` uses a subtle tinted header band over horizontal row lines; `plain` matches the card surface.",
        },
        {
          name: "size",
          type: `"default" | "sm"`,
          default: `"default"`,
          description:
            "Adjusts default row height, header height and cell padding.",
        },
        {
          name: "selectable",
          type: "boolean",
          default: "false",
          description:
            "Add a checkbox lane; shift-click or shift-drag selects ranges.",
        },
        {
          name: "swipeSelect",
          type: "boolean",
          default: "true",
          description:
            "Allow dragging across checkboxes while holding Shift to select ranges.",
        },
        {
          name: "selectedRowIds",
          type: "readonly string[]",
          description: "Controlled selection.",
        },
        {
          name: "defaultSelectedRowIds",
          type: "readonly string[]",
          description: "Initial selection.",
        },
        {
          name: "onSelectionChange",
          type: "(ids: string[]) => void",
          description: "Called when the selection changes.",
        },
        {
          name: "sort",
          type: `{ key: string; direction: "asc" | "desc" } | null`,
          description: "Controlled sort.",
        },
        {
          name: "defaultSort",
          type: `{ key: string; direction: "asc" | "desc" } | null`,
          default: "null",
          description: "Initial sort.",
        },
        {
          name: "onSortChange",
          type: "(sort: SortState) => void",
          description: "Called when a header cycles the sort.",
        },
        {
          name: "manualSorting",
          type: "boolean",
          default: "false",
          description: "Keep rows in the order given. Headers still cycle and report the sort, so you sort on the server or in your own grouping.",
        },
        {
          name: "resizable",
          type: "boolean",
          default: "false",
          description: "Drag column edges to resize.",
        },
        {
          name: "minColumnWidth",
          type: "number",
          default: "72",
          description: "Resize floor in px.",
        },
        {
          name: "onColumnResize",
          type: "(key: string, width: number) => void",
          description: "Called after a resize.",
        },
        {
          name: "reorderable",
          type: "boolean",
          default: "false",
          description: "Drag non-pinned headers to reorder.",
        },
        {
          name: "columnOrder",
          type: "readonly string[]",
          description: "Controlled column order (keys).",
        },
        {
          name: "defaultColumnOrder",
          type: "readonly string[]",
          description: "Initial column order.",
        },
        {
          name: "onColumnOrderChange",
          type: "(keys: string[]) => void",
          description: "Called after a reorder.",
        },
        {
          name: "rowReorderable",
          type: "boolean",
          description: "Rows drag by a grip in a leading lane, or move with Up and Down on the focused grip. Needs getRowId; off while a sort is active.",
        },
        {
          name: "onRowReorder",
          type: "(move: { rowId: string; from: number; to: number }) => void",
          description: "A row was dropped at a new place: reorder data to match. Indices are into data.",
        },
        {
          name: "rowHeight",
          type: "number",
          default: "44",
          description: 'Row height in px (defaults to 36 when `size="sm"`).',
        },
        {
          name: "headerHeight",
          type: "number",
          default: "40",
          description: 'Header height in px (defaults to 34 when `size="sm"`).',
        },
        {
          name: "height",
          type: "number",
          default: "440",
          description: "Viewport height in px.",
        },
        {
          name: "overscan",
          type: "number",
          default: "8",
          description: "Rows rendered beyond the viewport.",
        },
        {
          name: "loading",
          type: "boolean",
          default: "false",
          description: "Skeleton rows when empty, or loading footer otherwise.",
        },
        {
          name: "skeletonRows",
          type: "number",
          description: "Number of skeleton rows while loading with no data.",
        },
        {
          name: "onEndReached",
          type: "() => void",
          description: "Called when the list nears its end.",
        },
        {
          name: "endReachedThreshold",
          type: "number",
          default: "8",
          description: "How many rows from the end `onEndReached` fires.",
        },
        {
          name: "footer",
          type: "JSX.Element",
          description: "Band rendered under the last row.",
        },
        {
          name: "emptyState",
          type: "JSX.Element",
          default: `"No rows"`,
          description: "Shown when there are no rows and `loading` is off.",
        },
        {
          name: "renderCell",
          type: "(ctx: TableCellContext<T> & { content: JSX.Element }) => JSX.Element",
          description: "Wrap or replace any cell.",
        },
        {
          name: "renderHeader",
          type: "(ctx: TableHeaderContext<T>) => JSX.Element",
          description:
            "Replace a header label; spread `labelProps` onto your element.",
        },
        {
          name: "headerAccessory",
          type: "(ctx: TableHeaderContext<T>) => JSX.Element",
          description: "Extra content inside a header cell.",
        },
        {
          name: "gutter",
          type: "{ width: number; header?: JSX.Element; cell: (ctx: TableRowContext<T>) => JSX.Element }",
          description: "Leading lane before the checkbox.",
        },
        {
          name: "onRowClick",
          type: "(ctx: TableRowContext<T>, event: MouseEvent | KeyboardEvent) => void",
          description: "Called when a row is clicked, or activated with Enter or Space. Setting it makes rows focusable.",
        },
        {
          name: "rowLabel",
          type: "(ctx: TableRowContext<T>) => string",
          description: "Accessible name of a row, e.g. the record's title. Without it a row is named by its cells.",
        },
        {
          name: "rowClass",
          type: "(ctx: TableRowContext<T>) => string | undefined",
          description: "Extra class per row from its context.",
        },
        {
          name: "animateLayout",
          type: "boolean",
          default: "true",
          description:
            "Slide rows and columns smoothly on change. Off under reduced motion.",
        },
        {
          name: "labels",
          type: "Partial<TableLabels>",
          description:
            "Screen-reader words (row checkboxes, sort announcements, resize handles); English by default.",
        },
        {
          name: "class",
          type: "string",
          description: "Class for the outer surface.",
        },
        {
          name: "ref",
          type: "TableHandle | ((handle: TableHandle) => void)",
          description:
            "Imperative handle (`scrollToIndex`, `scrollToTop`, `element`).",
        },
      ],
      dataAttributes: [
        {
          name: "data-variant",
          description: "`surface` or `plain`.",
        },
        {
          name: "data-size",
          description: "`default` or `sm`.",
        },
        {
          name: "data-selected",
          description: "On selected rows.",
        },
        {
          name: "data-pinned",
          description: "`start` or `end` on pinned columns.",
        },
        {
          name: "data-pinned-edge",
          description: "On the trailing edge of the pinned column block.",
        },
        {
          name: "data-row-id",
          description: "The row id, on each row.",
        },
        {
          name: "data-col-key",
          description: "The column key, on header and body cells.",
        },
        {
          name: "data-dragging",
          description: "On a header while it is being dragged.",
        },
        {
          name: "data-resizing",
          description: "On a resize handle while it is being dragged.",
        },
        {
          name: "data-swipe-selecting",
          description:
            "On the scroll viewport while Shift-dragging checkboxes.",
        },
      ],
    },
    {
      name: "TableColumn",
      description: "Type of each entry in `columns`.",
      props: [
        {
          name: "key",
          type: "string",
          required: true,
          description:
            "Stable key; also the property read from the row when there is no `accessor`.",
        },
        {
          name: "header",
          type: "JSX.Element",
          required: true,
          description: "Header label.",
        },
        {
          name: "width",
          type: "number",
          default: "160",
          description: "Width in px.",
        },
        {
          name: "minWidth",
          type: "number",
          description: "Floor for resizing. Falls back to `minColumnWidth`.",
        },
        {
          name: "grow",
          type: "boolean",
          description: "Soak up leftover width (until resized).",
        },
        {
          name: "align",
          type: `"left" | "center" | "right"`,
          default: `"left"`,
          description: "Cell alignment.",
        },
        {
          name: "sortable",
          type: "boolean",
          description: "Make the header sort on click.",
        },
        {
          name: "pinned",
          type: `"start" | "end"`,
          description:
            "Keep this column sticky at the start or end edge during horizontal scroll. End-pinned columns sit last, in their given order; reordering stays between the pinned groups.",
        },
        {
          name: "resizable",
          type: "boolean",
          description: "Set `false` to opt out of resizing.",
        },
        {
          name: "accessor",
          type: "(row: T) => unknown",
          description: "Raw value for the cell, sorting and default rendering.",
        },
        {
          name: "sortValue",
          type: "(row: T) => string | number | null | undefined",
          description:
            "Value used for sorting when it differs from the accessor.",
        },
        {
          name: "cell",
          type: "(row: T, ctx: TableCellContext<T>) => JSX.Element",
          description: "Custom cell content.",
        },
        {
          name: "class",
          type: "string",
          description: "Class for body cells.",
        },
        {
          name: "headerClass",
          type: "string",
          description: "Class for the header cell.",
        },
      ],
    },
    {
      name: "TableSkeletonRow",
      description: "Placeholder row for custom loading states.",
      props: [
        {
          name: "index",
          type: "number",
          required: true,
          description: "Row index; varies the bar widths.",
        },
        {
          name: "cells",
          type: "readonly number[]",
          required: true,
          description: "Cell widths in px, in display order.",
        },
        {
          name: "height",
          type: "number",
          required: true,
          description: "Row height in px.",
        },
        {
          name: "cellPaddingClass",
          type: "string",
          default: `"px-3"`,
          description: "Horizontal cell padding class.",
        },
        {
          name: "class",
          type: "string",
          description: "Class for the row.",
        },
      ],
    },
    {
      name: "TableLoadingFooter",
      description: "Default “Loading more…” band with a spinner, for `footer`.",
      props: [
        {
          name: "label",
          type: "JSX.Element",
          default: `"Loading more…"`,
          description: "Text beside the spinner.",
        },
      ],
    },
    {
      name: "TableSortIndicator",
      description:
        "The header sort arrow indicator for custom `renderHeader` labels.",
      props: [
        {
          name: "direction",
          type: `"asc" | "desc" | null`,
          required: true,
          description: "Current sort of the column.",
        },
      ],
    },
    {
      name: "createControllableState",
      description:
        "`const [value, setValue] = createControllableState(() => props.value, defaultValue, onChange)` gives the table family its controlled-or-uncontrolled state. `tableHeaderLabelClass`, `compareTableValues` and the English `TABLE_LABELS` are exported too.",
      props: [],
    },
  ],
} satisfies ComponentDoc;
