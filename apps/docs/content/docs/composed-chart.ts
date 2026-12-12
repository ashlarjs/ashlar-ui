import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: [
    "Bars and lines on one date axis: daily P&L with a cumulative line",
    "Two measures with different units, each on its own `yAxisId` and `YAxis`",
  ],
  whenNotToUse: [
    "One kind of mark: use the single chart, which picks better defaults",
    "More than two value axes: split into charts that share an x range",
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
      'import { ComposedChart, Bar, Line, Grid, XAxis, YAxis, ChartTooltip } from "@/components/ui/charts/composed-chart"',
    code: '<ComposedChart data={days} aria-label="Daily and cumulative P&L">\n  <Grid />\n  <Bar dataKey="daily" />\n  <Line dataKey="cumulative" yAxisId="right" />\n  <XAxis />\n  <YAxis />\n  <YAxis yAxisId="right" orientation="right" />\n  <ChartTooltip />\n</ComposedChart>',
  },
  composition:
    "ComposedChart\n├── Grid\n├── Bar · Area · Line · ProfitLossLine\n├── XAxis\n├── YAxis (one per yAxisId)\n├── ChartTooltip\n└── ChartLegend",
  examples: [],
  notes: [
    {
      title: "Bars on a time axis",
      body: "When a time chart holds bars it insets the x range by half a step, so the first and last bars aren't cut in half.",
    },
    {
      title: "Composition",
      body: "Charts are built from parts. Each part (`Line`, `Grid`, `ChartTooltip` and so on) registers itself with the chart through context, so you order them like layers: the first draws at the back. Hover state lives apart from the layout, so moving over the plot only updates the tooltip, crosshair and hovered marks.",
    },
  ],
  api: [
    {
      name: "ComposedChart",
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
          description: "Stack bars and areas.",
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
      name: "Line",
      description: "A series drawn as a line.",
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
          description: "Name in the tooltip and legend. Default: `dataKey`.",
        },
        {
          name: "stroke",
          type: "string",
          description: "Colour. Default: the next chart colour.",
        },
        {
          name: "strokeWidth",
          type: "number",
          description: "Width.",
          default: "2",
        },
        {
          name: "curve",
          type: "CurveFactory",
          description: "d3 curve.",
          default: "curveMonotoneX",
        },
        {
          name: "fadeEdges",
          type: 'boolean | "left" | "right" | { left?, right? }',
          description: "Fade the stroke toward the plot edges.",
          default: "true",
        },
        {
          name: "showHighlight",
          type: "boolean",
          description:
            "While hovering, dim the line except a segment around the point.",
          default: "true",
        },
        {
          name: "glow",
          type: "boolean",
          description: "Soft blurred copy behind the stroke.",
        },
        {
          name: "showMarkers",
          type: "boolean",
          description: "Circles at every point.",
        },
        {
          name: "dashFromIndex",
          type: "number",
          description: "Dash the line from this row on, e.g. a projection.",
        },
        {
          name: "connectNulls",
          type: "boolean",
          description: "Join across missing values; `false` leaves gaps.",
          default: "true",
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
      name: "Area",
      description:
        "A series drawn as a filled area. Stacks when the chart is `stacked`.",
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
          name: "fillOpacity",
          type: "number",
          description: "Opacity at the top of the gradient.",
          default: "0.35",
        },
        {
          name: "showLine",
          type: "boolean",
          description: "Draw the edge line.",
          default: "true",
        },
        {
          name: "baseKey",
          type: "string",
          description: "Key of a lower edge, for a band between two series.",
        },
        {
          name: "fadeEdges",
          type: "FadeEdges",
          description: "Fade toward the plot edges.",
          default: "false",
        },
        {
          name: "dashFromIndex",
          type: "number",
          description: "Dash the edge from this row on.",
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
