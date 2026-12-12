import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: [
    "Comparing values across categories: P&L by month, volume by venue",
    "Gains and losses side by side, coloured per bar with `fillBy`",
    "Parts of each category's total with `stacked`",
  ],
  whenNotToUse: [
    "A continuous series over many dates: use [Line Chart](/docs/line-chart)",
    "Bars and lines on one date axis: use [Composed Chart](/docs/composed-chart)",
    "A walk from a start to a total: use [Waterfall Chart](/docs/waterfall-chart)",
  ],
  accessibility: [
    'The plot is a focusable `group` with `aria-roledescription="chart"`, named by `aria-label`',
    "Left and Right arrows move through the rows, PageUp and PageDown jump a tenth, Home and End go to the ends, Escape clears",
    "Each keyboard move reads the row out in a polite live region: the x value, then every series and its value",
    "The SVG is `aria-hidden`; the tooltip, crosshair and dots follow the keyboard as they follow the pointer",
    "Under reduced motion the reveal becomes a short fade and the tooltip stops gliding",
  ],
  usage: {
    imports:
      'import { BarChart, Bar, Grid, XAxis, YAxis, ChartTooltip } from "@/components/ui/charts/bar-chart"',
    code: '<BarChart data={months} aria-label="Monthly P&L">\n  <Grid />\n  <Bar dataKey="pnl" fillBy={(r) => (r.pnl >= 0 ? "var(--success)" : "var(--destructive)")} />\n  <XAxis />\n  <YAxis />\n  <ChartTooltip />\n</BarChart>',
  },
  composition:
    "BarChart\n├── Grid\n├── Bar (one per series)\n├── XAxis\n├── YAxis\n├── ChartTooltip\n└── ChartLegend",
  examples: [
    {
      id: "grouped",
      title: "Grouped",
      description: "Several `Bar`s sit side by side within each category.",
    },
    {
      id: "stacked",
      title: "Stacked",
      description: "`stacked` piles them; `stackGap` separates the segments.",
    },
  ],
  notes: [
    {
      title: "Composition",
      body: "Charts are built from parts. Each part (`Line`, `Grid`, `ChartTooltip` and so on) registers itself with the chart through context, so you order them like layers: the first draws at the back. Hover state lives apart from the layout, so moving over the plot only updates the tooltip, crosshair and hovered marks.",
    },
    {
      title: "Colour",
      body: "Series take the chart palette (`--chart-1` to `--chart-8`) in order. Gains and losses use the `--success` and `--destructive` roles, and chrome uses `--border` and `--muted-foreground`, so charts follow the theme in light and dark.",
    },
  ],
  api: [
    {
      name: "BarChart",
      props: [
        {
          name: "data",
          type: "Row[]",
          description: "One object per x value.",
          required: true,
        },
        {
          name: "xDataKey",
          type: "string",
          description: "Key of the x value.",
          default: '"name"',
        },
        {
          name: "aria-label",
          type: "string",
          description:
            "Names the chart for assistive technology. Say what it shows and over what period.",
        },
        {
          name: "aspectRatio",
          type: "string",
          description:
            "CSS aspect ratio of the plot. Ignored when `height` is set.",
          default: '"2 / 1"',
        },
        {
          name: "height",
          type: "number",
          description: "Fixed plot height in px.",
        },
        {
          name: "margin",
          type: "Partial<Margin>",
          description: "Space for axes around the plot.",
        },
        {
          name: "yDomain",
          type: "[number, number] | ((auto) => [number, number])",
          description: "Fix or adjust the value axis.",
        },
        {
          name: "yDomains",
          type: "Record<string, YDomainOverride>",
          description:
            "Per-axis domains when series use more than one `yAxisId`.",
        },
        {
          name: "yDomainMode",
          type: '"zero" | "include-zero" | "floating"',
          description:
            "How the value axis treats zero. `floating` fits prices and equity.",
        },
        {
          name: "formatX",
          type: "(value: unknown) => string",
          description:
            "Formats x values in the tooltip header and announcements.",
        },
        {
          name: "formatValue",
          type: "(value: number) => string",
          description: "Formats values in the tooltip and announcements.",
        },
        {
          name: "animate",
          type: "boolean",
          description:
            "Play the reveal on first paint. Always off under reduced motion.",
          default: "true",
        },
        {
          name: "class",
          type: "string",
          description: "Class for the outer wrapper.",
        },
        {
          name: "stacked",
          type: "boolean",
          description: "Stack bars.",
        },
        {
          name: "bandPadding",
          type: "number",
          description: "Space between categories, 0–1.",
          default: "0.24",
        },
      ],
    },
    {
      name: "Bar",
      description:
        "A series drawn as bars: side by side, or stacked when the chart is `stacked`.",
      props: [
        {
          name: "dataKey",
          type: "string",
          description: "Key of the values.",
          required: true,
        },
        {
          name: "label",
          type: "string",
          description: "Name in the tooltip and legend.",
        },
        {
          name: "fill",
          type: "string",
          description: "Colour. Default: the next chart colour.",
        },
        {
          name: "fillBy",
          type: "(row, index) => string",
          description:
            "Per-row colour, e.g. gains and losses. Also colours the tooltip dot.",
        },
        {
          name: "radius",
          type: "number",
          description: "Corner radius at the value end.",
          default: "4",
        },
        {
          name: "fadedOpacity",
          type: "number",
          description: "Opacity of other bars while one is hovered.",
          default: "0.35",
        },
        {
          name: "groupGap",
          type: "number",
          description: "Gap between grouped bars in px.",
          default: "3",
        },
        {
          name: "stackGap",
          type: "number",
          description: "Gap between stacked segments in px.",
          default: "0",
        },
        {
          name: "baseKey",
          type: "string",
          description: "Key of the lower end, for floating bars.",
        },
        {
          name: "showValue",
          type: "boolean",
          description: "Print each value above its bar.",
        },
        {
          name: "yAxisId",
          type: "string",
          description: "Value axis.",
          default: '"left"',
        },
      ],
    },
    {
      name: "Grid",
      description:
        "Dashed guide lines at the value ticks. Put it first so it draws under the marks.",
      props: [
        {
          name: "horizontal",
          type: "boolean",
          description: "Lines across at the value ticks.",
          default: "true",
        },
        {
          name: "vertical",
          type: "boolean",
          description: "Lines down at the x ticks.",
          default: "false",
        },
        {
          name: "numTicksRows",
          type: "number",
          description: "About how many rows.",
          default: "5",
        },
        {
          name: "fadeHorizontal",
          type: "boolean",
          description: "Fade rows out toward the plot edges.",
          default: "true",
        },
        {
          name: "zeroLine",
          type: "boolean",
          description: "Solid line at zero when the axis crosses it.",
          default: "true",
        },
        {
          name: "strokeDasharray",
          type: "string",
          description: 'Dash pattern; `"0"` for solid.',
          default: '"4 4"',
        },
      ],
    },
    {
      name: "XAxis",
      description:
        "Labels under the plot. Labels near the hovered point fade so the date pill reads cleanly.",
      props: [
        {
          name: "numTicks",
          type: "number",
          description: "About how many labels. Default: one per ~90px.",
        },
        {
          name: "formatTick",
          type: "(value: unknown) => string",
          description: "Formats each label.",
        },
        {
          name: "hoverFade",
          type: "boolean",
          description: "Fade labels near the hovered point.",
          default: "true",
        },
      ],
    },
    {
      name: "YAxis",
      description: "Value labels beside the plot.",
      props: [
        {
          name: "orientation",
          type: '"left" | "right"',
          description: "Which side.",
          default: '"left"',
        },
        {
          name: "yAxisId",
          type: "string",
          description: "Value axis to label.",
          default: '"left"',
        },
        {
          name: "numTicks",
          type: "number",
          description: "About how many labels.",
          default: "5",
        },
        {
          name: "formatValue",
          type: "(value: number) => string",
          description: "Formats each label. Default: compact numbers.",
        },
      ],
    },
    {
      name: "ChartTooltip",
      description:
        "Crosshair, dots, date pill and a panel that follow the pointer and the arrow keys.",
      props: [
        {
          name: "showCrosshair",
          type: "boolean",
          description:
            "Line at the hovered point; a band highlight on category charts.",
          default: "true",
        },
        {
          name: "showDots",
          type: "boolean",
          description: "Dots where lines meet the crosshair.",
          default: "true",
        },
        {
          name: "showDatePill",
          type: "boolean",
          description: "Date pill under the crosshair on time charts.",
          default: "true",
        },
        {
          name: "title",
          type: "(row, index) => string",
          description: "Panel header. Default: the formatted x value.",
        },
        {
          name: "rows",
          type: "(row, index) => TooltipRow[]",
          description: "Replaces the rows.",
        },
        {
          name: "content",
          type: "(row, index) => JSX.Element",
          description: "Replaces the panel body.",
        },
      ],
    },
    {
      name: "ChartLegend",
      description:
        "Lists the series under the plot. Pointing at one dims the rest; clicking hides it.",
      props: [
        {
          name: "toggle",
          type: "boolean",
          description: "Let people hide series by clicking.",
          default: "true",
        },
        {
          name: "align",
          type: '"start" | "center" | "end"',
          description: "Alignment.",
          default: '"start"',
        },
      ],
    },
  ],
} satisfies ComponentDoc;
