import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: [
    "Admin lists people search, filter and act on: customers, invoices, users, transfers",
    "A few hundred to a few thousand rows that fit in memory and page on the client",
    "Bulk actions on selected rows, with selection kept across pages",
  ],
  whenNotToUse: [
    "Data paged or filtered on the server: render [Table](/docs/table) or [Table Async](/docs/table-async) with your own toolbar",
    "Tens of thousands of rows people scroll through rather than page: use [Table](/docs/table)",
    "A dozen read-only rows: use [Simple Table](/docs/simple-table)",
  ],
  accessibility: [
    "The search field is labelled from its placeholder, Escape clears it, and the result count is announced in a polite live region after typing stops",
    "Filter and View menus are Kobalte menus: arrow keys move, Space toggles an option without closing the menu, Escape closes it and returns focus",
    'Filter buttons name their state ("Status: 2 selected"); the pager is a `nav` with named buttons and `aria-current="page"` on the current page',
    "Everything Table provides still applies: sortable headers with `aria-sort`, named row checkboxes and neutral selected rows",
  ],
  usage: {
    imports: `import { DataTable, DataTableRowActions, type DataTableColumn } from "@/components/ui/data-table"`,
    code: `<DataTable
  aria-label="Customers"
  data={customers}
  columns={columns}
  getRowId={(c) => c.id}
  filters={[{ key: "status", label: "Status", options: [{ value: "active", label: "Active" }] }]}
  selectable
  bulkActions={(rows, clear) => <Button size="sm" onClick={clear}>Export {rows.length}</Button>}
  onRowClick={({ row }) => open(row)}
/>`,
  },
  examples: [
    {
      id: "pinned",
      title: "Pinned Columns",
      description:
        "Pass `pinStart` to keep selection checkboxes and leading data fixed during horizontal scrolling.",
    },
    {
      id: "loading",
      title: "Loading Skeleton",
      description: "Pass `loading` while initial data is fetching.",
    },
    {
      id: "empty",
      title: "Empty State",
    },
  ],
  notes: [
    {
      title: "What it adds to Table",
      body: "It builds on [Table](/docs/table), adding search with quick Escape clear, faceted filters, column visibility, pinned start columns, skeleton loading states and screen-reader status announcements. Filtering, search, sorting and paging run on `@tanstack/table-core` through the `createSolidTable` adapter in `lib/solid-table`.",
    },
    {
      title: "Data flow",
      body: "Everything runs on the client from filter to search, sort and pagination. Selection survives paging. For server-side data, page and filter on the server and render Table directly.",
    },
    {
      title: "Narrow containers",
      body: "The toolbar follows the table's own width, not the window's. Below 40rem the search takes its own row, and when the filter buttons can't share a row with your `toolbar` controls they fold into one Filter menu. Below 28rem the pager switches to its compact form.",
    },
    {
      title: "Row actions and selection",
      body: "Put `DataTableRowActions` with an `actions` list in an actions column so clicks inside it stay isolated from `onRowClick`. Hold Shift and click or drag across checkboxes to select a range.",
    },
  ],
  api: [
    {
      name: "DataTable",
      props: [
        {
          name: "data",
          type: "readonly T[]",
          required: true,
          description: "All rows.",
        },
        {
          name: "columns",
          type: "readonly DataTableColumn<T>[]",
          required: true,
          description: "Table columns plus `label` (menu name) and `hideable`.",
        },
        {
          name: "getRowId",
          type: "(row: T, index: number) => string",
          required: true,
          description: "Stable id per row.",
        },
        {
          name: "searchText",
          type: "((row: T) => string) | false",
          description:
            "Text the search matches. Default reads every string or number field. Pass `false` to hide search.",
        },
        {
          name: "searchPlaceholder",
          type: "string",
          default: `"Search…"`,
          description: "Also its accessible name.",
        },
        {
          name: "filters",
          type: "DataTableFilter<T>[]",
          description:
            "Faceted multi-select filters, each `{ key, label, options, accessor? }`.",
        },
        {
          name: "defaultSort",
          type: "SortState",
          description: "Starting sort.",
        },
        {
          name: "defaultHiddenColumns",
          type: "string[]",
          description: "Columns hidden at first.",
        },
        {
          name: "defaultPageSize",
          type: "number",
          default: "10",
          description: "Rows per page.",
        },
        {
          name: "pageSizeOptions",
          type: "number[]",
          default: "[10, 20, 50]",
          description: "Rows-per-page choices.",
        },
        {
          name: "selectable",
          type: "boolean",
          default: "false",
          description: "Checkbox column and selection bar.",
        },
        {
          name: "swipeSelect",
          type: "boolean",
          default: "true",
          description:
            "Drag across checkboxes with Shift held to select a range.",
        },
        {
          name: "selectedRowIds / onSelectionChange",
          type: "string[] / (ids) => void",
          description: "Controlled selection.",
        },
        {
          name: "pinStart",
          type: "boolean | readonly string[]",
          default: "false",
          description:
            "Pin the first data column (with `true`) or named column keys to the start edge.",
        },
        {
          name: "loading",
          type: "boolean",
          default: "false",
          description: "Render skeleton placeholder rows while fetching.",
        },
        {
          name: "loadingRows",
          type: "number",
          default: "5",
          description: "Number of skeleton rows shown while `loading`.",
        },
        {
          name: "size",
          type: `"default" | "sm"`,
          default: `"default"`,
          description: "Control density for cells and headers.",
        },
        {
          name: "bulkActions",
          type: "(rows: T[], clear: () => void) => JSX.Element",
          description: "Controls in the selection bar.",
        },
        {
          name: "toolbar",
          type: "JSX.Element",
          description: "Extra controls at the end of the toolbar.",
        },
        {
          name: "emptyState",
          type: "JSX.Element",
          description: "Shown when `data` is empty.",
        },
        {
          name: "noun",
          type: "string",
          default: `"rows"`,
          description: "Used in the footer and empty copy.",
        },
        {
          name: "rowHeight",
          type: "number",
          default: "48",
          description: 'Row height in px (defaults to 36 when `size="sm"`).',
        },
        {
          name: "variant",
          type: `"plain" | "surface"`,
          default: `"plain"`,
          description:
            "`plain` keeps headers on the card surface; `surface` adds a subtle muted header band.",
        },
        {
          name: "onRowClick",
          type: "(ctx, event) => void",
          description: "Row click, or Enter or Space on a focused row, e.g. to open a detail drawer. Setting it makes rows focusable.",
        },
        {
          name: "rowLabel",
          type: "(ctx: TableRowContext<T>) => string",
          description: "Accessible name of a row, e.g. the record's title.",
        },
        {
          name: "rowClass",
          type: "(ctx: TableRowContext<T>) => string | undefined",
          description: "Extra class per row from its context.",
        },
        {
          name: "labels",
          type: "Partial<DataTableLabels>",
          description:
            "Words for the toolbar, empty states and pagination; English by default.",
        },
        {
          name: "class",
          type: "string",
          description: "Class for the outer wrapper.",
        },
      ],
    },
    {
      name: "DataTableRowActions",
      description: "⋯ menu for a row. Its clicks don't reach `onRowClick`.",
      props: [
        {
          name: "actions",
          type: "readonly { label: string; icon?: JSX.Element; onSelect: () => void; destructive?: boolean; disabled?: boolean; separatorBefore?: boolean }[]",
          required: true,
          description: "Menu items, in order.",
        },
        {
          name: "label",
          type: "string",
          default: `"Row actions"`,
          description: "Accessible name of the trigger.",
        },
      ],
    },
  ],
} satisfies ComponentDoc;
