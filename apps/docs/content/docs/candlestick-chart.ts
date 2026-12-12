import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: [
    "Price action per period: open, high, low and close",
    "Price with volume underneath, using a `Bar` on its own `yAxisId`",
  ],
  whenNotToUse: [
    "Only the close matters: use [Line Chart](/docs/line-chart)",
    "Hundreds of periods in a small space: candles get too thin, use a line",
  ],
  accessibility: [
    'The plot is a focusable `group` with `aria-roledescription="chart"`, named by `aria-label`',
    "Left and Right arrows move through the rows, PageUp and PageDown jump a tenth, Home and End go to the ends, Escape clears",
    "Each keyboard move reads the row out in a polite live region: the x value, then every series and its value",
    "The SVG is `aria-hidden`; the tooltip, crosshair and dots follow the keyboard as they follow the pointer",
    "Under reduced motion the reveal becomes a short fade and the tooltip stops gliding",
    "Candles that close up and down differ in colour and in where the body sits; the tooltip lists open, high, low and close in words",
  ],
  usage: {
    imports:
      'import { CandlestickChart, Candlestick, Grid, XAxis, YAxis, ChartTooltip } from "@/components/ui/charts/candlestick-chart"',
    code: '<CandlestickChart data={ohlc} aria-label="Daily candles">\n  <Grid />\n  <Candlestick />\n  <XAxis />\n  <YAxis orientation="right" />\n  <ChartTooltip showDots={false} />\n</CandlestickChart>',
  },
  composition:
    "CandlestickChart\n├── Grid\n├── Bar (volume, optional)\n├── Candlestick\n├── XAxis\n├── YAxis\n└── ChartTooltip",
  examples: [
    {
      id: "live",
      title: "Live feed",
      description: "Replace the data signal as ticks arrive; the last candle updates in place and old ones scroll off.",
    },
  ],
  notes: [
    {
      title: "Volume",
      body: 'Add `<Bar dataKey="volume" yAxisId="volume" tooltip={false} />` before the candles and squeeze its axis with `yDomains={{ volume: ([, hi]) => [0, hi * 4] }}` so the bars sit in the bottom quarter.',
    },
    {
      title: "Colour",
      body: "Series take the chart palette (`--chart-1` to `--chart-8`) in order. Gains and losses use the `--success` and `--destructive` roles, and chrome uses `--border` and `--muted-foreground`, so charts follow the theme in light and dark.",
    },
  ],
  api: [
    {
      name: "CandlestickChart",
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
      ],
    },
    {
      name: "Candlestick",
      description: "Candles from open, high, low and close keys.",
      props: [
        {
          name: "openKey",
          type: "string",
          description: "",
          default: '"open"',
        },
        {
          name: "highKey",
          type: "string",
          description: "",
          default: '"high"',
        },
        {
          name: "lowKey",
          type: "string",
          description: "",
          default: '"low"',
        },
        {
          name: "closeKey",
          type: "string",
          description: "",
          default: '"close"',
        },
        {
          name: "positiveFill",
          type: "string",
          description: "Colour of candles that close at or above the open.",
          default: "var(--success)",
        },
        {
          name: "negativeFill",
          type: "string",
          description: "Colour of candles that close below the open.",
          default: "var(--destructive)",
        },
        {
          name: "widthRatio",
          type: "number",
          description: "Body width as a share of each slot.",
          default: "0.7",
        },
        {
          name: "fadedOpacity",
          type: "number",
          description: "Opacity of other candles while one is hovered.",
          default: "0.4",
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
