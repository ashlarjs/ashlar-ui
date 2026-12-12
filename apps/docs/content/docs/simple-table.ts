import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: [
    "Read-only reference content: prop tables, fee schedules, a trade's fills, a monthly summary",
    "Rendering Markdown or MDX tables with the library's look",
    "Small tables with a sticky header, a pinned first column or a totals footer",
  ],
  whenNotToUse: [
    "Hundreds of rows, or people need to sort, select or resize: use [Table](/docs/table)",
    "Filtering, searching and acting on rows: use [Data Table](/docs/data-table)",
    "Features across plans with yes / no marks: use [Comparison Table](/docs/comparison-table)",
  ],
  accessibility: [
    "It renders a real `table` with `thead`, `tbody`, `th` and `td`, so screen readers announce headers with each cell",
    "When the table overflows, its scroll container becomes focusable (`tabindex=0`), so it scrolls with the arrow keys",
    "Add a `SimpleTableCaption`, or an `aria-label` on the table, to name it",
  ],
  usage: {
    imports: `import {
  SimpleTable,
  SimpleTableBody,
  SimpleTableCell,
  SimpleTableHead,
  SimpleTableHeader,
  SimpleTableRow,
} from "@/components/ui/simple-table"`,
    code: `<SimpleTable>
  <SimpleTableHeader>
    <SimpleTableRow>
      <SimpleTableHead>Prop</SimpleTableHead>
      <SimpleTableHead>Description</SimpleTableHead>
    </SimpleTableRow>
  </SimpleTableHeader>
  <SimpleTableBody>
    <SimpleTableRow>
      <SimpleTableCell variant="code">size</SimpleTableCell>
      <SimpleTableCell>Height and padding.</SimpleTableCell>
    </SimpleTableRow>
  </SimpleTableBody>
</SimpleTable>`,
  },
  composition: `SimpleTable
├── SimpleTableCaption
├── SimpleTableHeader
│   └── SimpleTableRow
│       └── SimpleTableHead
├── SimpleTableBody
│   └── SimpleTableRow
│       └── SimpleTableCell   variant
└── SimpleTableFooter
    └── SimpleTableRow
        └── SimpleTableCell`,
  examples: [
    {
      id: "compact",
      title: "Compact with Footer",
      description:
        'Use `size="sm"` with `SimpleTableFooter` and `SimpleTableCaption` for dense summaries.',
    },
    {
      id: "pinned",
      title: "Sticky Header and Pinned Column",
      description:
        "Keep the header and leading column visible while scrolling wide data.",
    },
    {
      id: "numbers",
      title: "Numbers",
    },
    {
      id: "comparison",
      title: "Comparisons",
      description:
        "Short values across many columns fit a reading column without scrolling.",
    },
    {
      id: "markdown",
      title: "Markdown Tables",
      description:
        "Map the table elements in your MDX components so GFM tables render as SimpleTable.",
    },
    {
      id: "plain",
      title: "Unframed Default",
      description:
        'Use `variant="default"` for horizontal row lines without an outer card frame.',
    },
  ],
  notes: [
    {
      title: "Overflow and scroll hints",
      body: "Inline code never breaks inside a word. When the table overflows horizontally or vertically, the scroll container becomes keyboard-focusable (`tabindex=0`) and tracks `data-scrolled-start`, `data-scrolled-end` and `data-scrolled-top`. When no columns are pinned, `scrollFade` softly fades overflowing horizontal edges.",
    },
    {
      title: "Inline code and alignment",
      body: "Bare `<code>` in `default` and `numeric` cells and in headers gets the inline-code chip; code with its own `class` keeps it. `align` is logical (`start`, `end`, `left`, `center`, `right`), so Markdown alignments follow the writing direction.",
    },
  ],
  api: [
    {
      name: "SimpleTable",
      extends: "table",
      props: [
        {
          name: "variant",
          type: `"surface" | "default" | "grid"`,
          default: `"surface"`,
          description:
            "`surface` frames the table with horizontal row lines and a subtle header band; `default` keeps unframed row lines; `grid` adds column dividers.",
        },
        {
          name: "size",
          type: `"default" | "sm"`,
          default: `"default"`,
          description: "Controls header height and cell padding.",
        },
        {
          name: "wrap",
          type: "boolean",
          default: "true",
          description:
            "Allow cell text to wrap onto multiple lines. Pass `false` for single-line scrolling.",
        },
        {
          name: "stickyHeader",
          type: "boolean",
          default: "false",
          description:
            "Stick the header row when the container scrolls vertically.",
        },
        {
          name: "scrollFade",
          type: "boolean",
          default: "true",
          description: "Fade horizontal scroll edges when no column is pinned.",
        },
        {
          name: "cellMinWidth",
          type: `"auto" | "always" | "none"`,
          default: `"auto"`,
          description: "Floor for body-text cells on narrow screens.",
        },
        {
          name: "containerClass",
          type: "string",
          description:
            "Class for the outer table frame (pass height caps like `max-h-64` here).",
        },
        {
          name: "containerRef",
          type: "(el: HTMLDivElement) => void",
          description: "Receives the internal scroll element.",
        },
      ],
      dataAttributes: [
        {
          name: "data-variant",
          description: "Resolved variant (`surface`, `default`, or `grid`).",
        },
        {
          name: "data-size",
          description: "Density size (`default` or `sm`).",
        },
        {
          name: "data-nowrap",
          description: "Present when `wrap` is `false`.",
        },
        {
          name: "data-scrolled-start",
          description:
            "Present on the scroll container when scrolled away from the start edge.",
        },
        {
          name: "data-scrolled-end",
          description:
            "Present on the scroll container while more content remains at the end edge.",
        },
        {
          name: "data-scrolled-top",
          description:
            "Present on the scroll container when scrolled vertically.",
        },
        {
          name: "data-overflowing",
          description:
            "Present on the scroll container when scrolling is active.",
        },
      ],
    },
    {
      name: "SimpleTableHeader",
      extends: "thead",
      props: [],
    },
    {
      name: "SimpleTableBody",
      extends: "tbody",
      props: [],
    },
    {
      name: "SimpleTableFooter",
      extends: "tfoot",
      props: [],
    },
    {
      name: "SimpleTableRow",
      extends: "tr",
      props: [],
    },
    {
      name: "SimpleTableHead",
      extends: "th",
      props: [
        {
          name: "align",
          type: `"start" | "end" | "center" | "left" | "right" | "justify" | "char"`,
          description:
            "Logical alignment (`left` maps to start, `right` to end).",
        },
        {
          name: "pinned",
          type: `"start" | "end"`,
          description: "Stick this header cell to the start or end edge.",
        },
        {
          name: "pinnedEdge",
          type: "boolean",
          description:
            "Show a soft edge shadow when content scrolls underneath.",
        },
      ],
    },
    {
      name: "SimpleTableCell",
      extends: "td",
      props: [
        {
          name: "variant",
          type: `"default" | "code" | "code-muted" | "type" | "numeric"`,
          default: `"default"`,
          description:
            "Formatting preset (`code`, `code-muted`, `type`, or `numeric`).",
        },
        {
          name: "align",
          type: `"start" | "end" | "center" | "left" | "right" | "justify" | "char"`,
          description: "Logical cell alignment.",
        },
        {
          name: "pinned",
          type: `"start" | "end"`,
          description: "Stick this cell to the start or end edge.",
        },
        {
          name: "pinnedEdge",
          type: "boolean",
          description:
            "Show a soft edge shadow when content scrolls underneath.",
        },
      ],
    },
    {
      name: "SimpleTableCaption",
      extends: "caption",
      props: [],
    },
  ],
} satisfies ComponentDoc;
