import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: [
    "Under a table or list that loads one page at a time: logs, invoices, search results.",
    "When people need to know how much there is and jump to the first, last or a nearby page.",
  ],
  whenNotToUse: [
    "A feed read top to bottom: load more as people scroll.",
    "Where a page sits in a hierarchy: use Breadcrumb.",
    "A handful of rows: show them all.",
  ],
  accessibility: [
    "A `nav` landmark labelled \"Pagination\" around real buttons named \"Previous page\", \"Page 4\", \"Next page\".",
    "The current page carries `aria-current=\"page\"`; the ellipses are hidden.",
    "At the first or last page the arrow is `aria-disabled`, not disabled, so it keeps focus.",
    "After a number is pressed, focus follows that page to its new position.",
    "The compact \"Page 2 of 9\" text and `PaginationSummary` are polite live regions.",
    "Rows per page is a native `select` with a visible label.",
  ],
  usage: {
    imports: `import { Pagination, PaginationPageSize, PaginationSummary } from "@/components/ui/pagination"`,
    code: "<Pagination page={page} pageCount={12} onPageChange={setPage} />",
  },
  examples: [
    {
      id: "sizes",
      title: "Sizes",
    },
    {
      id: "compact",
      title: "Compact",
      description: "Use on phones and narrow panels.",
    },
    {
      id: "auto-compact",
      title: "Auto compact",
      description: "`compact=\"auto\"` drops the numbers only while the row is too narrow. Drag the corner to resize.",
    },
    {
      id: "loading",
      title: "Loading",
      description: "`disabled` while the next page loads: shown, but nothing can be pressed.",
    },
  ],
  notes: [
    {
      title: "Accessibility",
      body: "A `nav` labelled Pagination; the current page button has `aria-current=\"page\"`, prev / next are disabled at the ends. `getPageRange` is exported if you build your own.",
    },
  ],
  api: [
    {
      name: "Pagination",
      extends: "nav",
      props: [
        {
          name: "size",
          type: `"sm" | "default" | "lg"`,
          default: `"default"`,
          description: "Height of the page buttons, from 24 to 32px.",
        },
        {
          name: "page",
          type: "number",
          required: true,
          description: "Current page, 1-based.",
        },
        {
          name: "pageCount",
          type: "number",
          required: true,
          description: "Number of pages.",
        },
        {
          name: "onPageChange",
          type: "(page: number) => void",
          required: true,
          description: "Called with the page to show (clamped).",
        },
        {
          name: "siblings",
          type: "number",
          default: "1",
          description: "Pages either side of the current one before an ellipsis.",
        },
        {
          name: "compact",
          type: `boolean | "auto"`,
          default: "false",
          description: `Prev / next and a "Page x of y" label only.`,
        },
        {
          name: "disabled",
          type: "boolean",
          default: "false",
          description: "While rows load: shown, but nothing can be pressed. Sets `aria-busy`.",
        },
      ],
    },
    {
      name: "PaginationSummary",
      extends: "p",
      props: [
        {
          name: "page",
          type: "number",
          required: true,
          description: "Current page.",
        },
        {
          name: "pageSize",
          type: "number",
          required: true,
          description: "Rows per page.",
        },
        {
          name: "total",
          type: "number",
          required: true,
          description: "Total rows.",
        },
        {
          name: "noun",
          type: "string",
          default: "the locale's",
          description: "What is being counted.",
        },
      ],
    },
    {
      name: "PaginationPageSize",
      props: [
        {
          name: "size",
          type: `"sm" | "default" | "lg"`,
          default: `"default"`,
          description: "Matches `Pagination`; the select is 24, 28 or 32px tall.",
        },
        {
          name: "value",
          type: "number",
          required: true,
          description: "Rows per page.",
        },
        {
          name: "onChange",
          type: "(size: number) => void",
          required: true,
          description: "Called with the new size.",
        },
        {
          name: "options",
          type: "number[]",
          default: "[10, 20, 50]",
          description: "Choices.",
        },
      ],
    },
  ],
} satisfies ComponentDoc;
