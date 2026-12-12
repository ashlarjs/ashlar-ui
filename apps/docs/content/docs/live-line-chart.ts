import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: [
    "Streaming prices or metrics: ticks arriving every second",
    "A fixed time window that scrolls with the clock",
  ],
  whenNotToUse: [
    "Historical data: use [Line Chart](/docs/line-chart)",
    "Updates slower than once a minute: re-render a normal line chart",
  ],
  accessibility: [
    'The plot is a focusable `group` with `aria-roledescription="chart"`, named by `aria-label`',
    "Left and Right arrows move through the rows, PageUp and PageDown jump a tenth, Home and End go to the ends, Escape clears",
    "Each keyboard move reads the row out in a polite live region: the x value, then every series and its value",
    "The SVG is `aria-hidden`; the tooltip, crosshair and dots follow the keyboard as they follow the pointer",
    "The window scrolls only while the tab is visible, and under reduced motion it steps to each new point instead of scrolling",
  ],
  usage: {
    imports:
      'import { LiveLineChart, LiveLine, Grid, XAxis, YAxis, ChartTooltip } from "@/components/ui/charts/live-line-chart"',
    code: '<LiveLineChart data={ticks()} window={60_000} aria-label="Price, last minute">\n  <Grid />\n  <LiveLine dataKey="price" />\n  <XAxis />\n  <YAxis orientation="right" />\n  <ChartTooltip />\n</LiveLineChart>',
  },
  examples: [],
  notes: [
    {
      title: "Memory",
      body: "The chart draws only rows inside the window but keeps whatever you pass. Trim old rows yourself, e.g. `[...rows.slice(-500), next]`.",
    },
  ],
  api: [
    {
      name: "LiveLineChart",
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
          default: '"date"',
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
          name: "class",
          type: "string",
          description: "Class for the outer wrapper.",
        },
        {
          name: "window",
          type: "number",
          description: "Time shown, in ms.",
          default: "60000",
        },
        {
          name: "smooth",
          type: "boolean",
          description: "Scroll with the clock between updates.",
          default: "true",
        },
      ],
    },
    {
      name: "LiveLine",
      description:
        "A `Line` that fades in from the left and ends in a pulsing dot with the latest value.",
      props: [
        {
          name: "dataKey",
          type: "string",
          description: "",
          required: true,
        },
        {
          name: "label",
          type: "string",
          description: "",
        },
        {
          name: "stroke",
          type: "string",
          description: "",
        },
        {
          name: "strokeWidth",
          type: "number",
          description: "",
          default: "2",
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
  ],
} satisfies ComponentDoc;
