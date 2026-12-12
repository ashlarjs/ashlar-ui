import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: [
    "Comparing two or three profiles across five to eight measures: strategy scorecards",
    "Measures on the same scale, or scored out of the same maximum",
  ],
  whenNotToUse: [
    "Measures with different units: normalise them first, or use [Bar Chart](/docs/bar-chart)",
    "More than three series: the shapes overlap",
  ],
  accessibility: [
    'The chart is a focusable `group` with `aria-roledescription="chart"`, named by `aria-label`',
    "Arrow keys move through the items, Home and End go to the ends, Escape clears",
    "Each keyboard move reads the item out in a polite live region",
    "Each spoke has a text label, and the tooltip and announcement list every series' value",
  ],
  usage: {
    imports: 'import { RadarChart } from "@/components/ui/charts/radar-chart"',
    code: '<RadarChart data={metrics} max={10} series={[{ dataKey: "core" }, { dataKey: "hedge" }]} aria-label="Book scores" />',
  },
  examples: [],
  api: [
    {
      name: "RadarChart",
      props: [
        {
          name: "data",
          type: "Row[]",
          description: "One row per spoke.",
          required: true,
        },
        {
          name: "series",
          type: "{ dataKey, label?, color? }[]",
          description: "",
          required: true,
        },
        {
          name: "axisKey",
          type: "string",
          description: "",
          default: '"axis"',
        },
        {
          name: "max",
          type: "number",
          description: "Value at the rim. Default: the largest value.",
        },
        {
          name: "levels",
          type: "number",
          description: "Grid rings.",
          default: "4",
        },
        {
          name: "fillOpacity",
          type: "number",
          description: "",
          default: "0.2",
        },
        {
          name: "showLegend",
          type: "boolean",
          description: "",
          default: "true",
        },
        {
          name: "formatValue",
          type: "(value: number) => string",
          description: "",
        },
        {
          name: "aria-label",
          type: "string",
          description: "",
        },
      ],
    },
  ],
} satisfies ComponentDoc;
