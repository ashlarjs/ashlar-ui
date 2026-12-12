import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: [
    "Cumulative P&L that moves between gains and losses",
    "Any series where crossing a threshold changes its meaning: drawdown against a limit",
  ],
  whenNotToUse: [
    "A series that never crosses its baseline: a plain [Line](/docs/line-chart) is calmer",
    "Daily P&L bars: use [Bar Chart](/docs/bar-chart) with `fillBy`",
  ],
  accessibility: [
    'The plot is a focusable `group` with `aria-roledescription="chart"`, named by `aria-label`',
    "Left and Right arrows move through the rows, PageUp and PageDown jump a tenth, Home and End go to the ends, Escape clears",
    "Each keyboard move reads the row out in a polite live region: the x value, then every series and its value",
    "The SVG is `aria-hidden`; the tooltip, crosshair and dots follow the keyboard as they follow the pointer",
    "Under reduced motion the reveal becomes a short fade and the tooltip stops gliding",
    "The tooltip dot and row take the gain or loss colour, and the value carries its sign, so colour is not the only cue",
  ],
  usage: {
    imports:
      'import { LineChart, Grid, XAxis, YAxis, ChartTooltip } from "@/components/ui/charts/line-chart"\nimport { ProfitLossLine } from "@/components/ui/charts/profit-loss-line"',
    code: '<LineChart data={rows} aria-label="Cumulative P&L">\n  <Grid />\n  <ProfitLossLine dataKey="pnl" />\n  <XAxis />\n  <YAxis />\n  <ChartTooltip />\n</LineChart>',
  },
  examples: [],
  notes: [
    {
      title: "How the split works",
      body: "The stroke and fill use a gradient with a hard stop where the baseline meets the value axis, so the colour changes exactly at the crossing, between data points too.",
    },
  ],
  api: [
    {
      name: "ProfitLossLine",
      description: "Goes inside `LineChart` or `ComposedChart`.",
      props: [
        {
          name: "dataKey",
          type: "string",
          description: "Key of the running P&L.",
          required: true,
        },
        {
          name: "label",
          type: "string",
          description: "Name in the tooltip.",
        },
        {
          name: "baseline",
          type: "number",
          description: "Value that splits gains from losses.",
          default: "0",
        },
        {
          name: "positiveStroke",
          type: "string",
          description: "",
          default: "var(--success)",
        },
        {
          name: "negativeStroke",
          type: "string",
          description: "",
          default: "var(--destructive)",
        },
        {
          name: "showArea",
          type: "boolean",
          description: "Fill between the line and the baseline.",
          default: "true",
        },
        {
          name: "fillOpacity",
          type: "number",
          description: "",
          default: "0.28",
        },
        {
          name: "strokeWidth",
          type: "number",
          description: "",
          default: "2",
        },
      ],
    },
  ],
} satisfies ComponentDoc;
