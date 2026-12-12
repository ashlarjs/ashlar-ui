import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: [
    "Explaining how a start becomes an end: gross to net P&L, last month's balance to this month's",
    "Showing which items add and which subtract",
  ],
  whenNotToUse: [
    "Values that don't add up to a total: use [Bar Chart](/docs/bar-chart)",
  ],
  accessibility: [
    'The plot is a focusable `group` with `aria-roledescription="chart"`, named by `aria-label`',
    "Left and Right arrows move through the rows, PageUp and PageDown jump a tenth, Home and End go to the ends, Escape clears",
    "Each keyboard move reads the row out in a polite live region: the x value, then every series and its value",
    "The SVG is `aria-hidden`; the tooltip, crosshair and dots follow the keyboard as they follow the pointer",
    "Under reduced motion the reveal becomes a short fade and the tooltip stops gliding",
    "Each step's tooltip and announcement show its signed change, not just its colour",
  ],
  usage: {
    imports:
      'import { BarChart, Grid, XAxis, YAxis, ChartTooltip } from "@/components/ui/charts/bar-chart"\nimport { Waterfall, waterfallData } from "@/components/ui/charts/waterfall"',
    code: 'const data = waterfallData([\n  { name: "Gross", value: 48200 },\n  { name: "Fees", value: -2900 },\n  { name: "Net", total: true },\n]);\n\n<BarChart data={data}>\n  <Grid />\n  <Waterfall />\n  <XAxis />\n  <YAxis />\n  <ChartTooltip />\n</BarChart>',
  },
  examples: [],
  api: [
    {
      name: "waterfallData",
      description:
        "Turns changes into floating steps. Rows with `total: true` draw from zero to the running total.",
      props: [
        {
          name: "rows",
          type: "Row[]",
          description: "Changes in order.",
          required: true,
        },
        {
          name: "options.valueKey",
          type: "string",
          description: "",
          default: '"value"',
        },
        {
          name: "options.totalKey",
          type: "string",
          description: "",
          default: '"total"',
        },
      ],
    },
    {
      name: "Waterfall",
      description: "Goes inside `BarChart`.",
      props: [
        {
          name: "positiveFill",
          type: "string",
          description: "",
          default: "var(--success)",
        },
        {
          name: "negativeFill",
          type: "string",
          description: "",
          default: "var(--destructive)",
        },
        {
          name: "totalFill",
          type: "string",
          description: "",
          default: "var(--chart-8)",
        },
        {
          name: "connectors",
          type: "boolean",
          description: "Dashed lines joining the steps.",
          default: "true",
        },
        {
          name: "label",
          type: "string",
          description: "Tooltip row name.",
          default: '"Change"',
        },
        {
          name: "formatValue",
          type: "(value: number) => string",
          description: "",
        },
      ],
    },
  ],
} satisfies ComponentDoc;
