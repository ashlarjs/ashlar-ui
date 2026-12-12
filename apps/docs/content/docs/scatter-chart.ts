import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: [
    "Two measures per item: return against volatility",
    "A third measure as size with `sizeKey`, as a bubble chart",
  ],
  whenNotToUse: [
    "One measure over time: use [Line Chart](/docs/line-chart)",
    "Thousands of points: SVG circles get slow, aggregate first",
  ],
  accessibility: [
    'The plot is a focusable `group` with `aria-roledescription="chart"`, named by `aria-label`',
    "Arrow keys step through the rows in data order; sort rows by x so the order matches the plot",
    "Each keyboard move reads the row out in a polite live region",
    "The pointer picks the nearest point within 40px",
  ],
  usage: {
    imports:
      'import { ScatterChart, Scatter, Grid, XAxis, YAxis, ChartTooltip } from "@/components/ui/charts/scatter-chart"',
    code: '<ScatterChart data={strategies} xDataKey="vol" aria-label="Return against volatility">\n  <Grid vertical />\n  <Scatter dataKey="ret" sizeKey="capital" />\n  <XAxis />\n  <YAxis />\n  <ChartTooltip showCrosshair={false} />\n</ScatterChart>',
  },
  examples: [],
  api: [
    {
      name: "ScatterChart",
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
      ],
    },
    {
      name: "Scatter",
      props: [
        {
          name: "dataKey",
          type: "string",
          description: "Key of the y values.",
          required: true,
        },
        {
          name: "label",
          type: "string",
          description: "",
        },
        {
          name: "fill",
          type: "string",
          description: "",
        },
        {
          name: "fillBy",
          type: "(row, index) => string",
          description: "Per-point colour.",
        },
        {
          name: "sizeKey",
          type: "string",
          description: "Key that sizes each point.",
        },
        {
          name: "radius",
          type: "number | [number, number]",
          description: "Radius, or the range with `sizeKey`.",
          default: "4",
        },
        {
          name: "fillOpacity",
          type: "number",
          description: "",
          default: "0.75",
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
  ],
} satisfies ComponentDoc;
