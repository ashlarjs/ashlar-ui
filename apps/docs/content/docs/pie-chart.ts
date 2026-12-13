import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: [
    "Show how a few categories divide a single total. In the portfolio above, you can see at a glance that equities account for almost half the value.",
    "Keep the donut centre when the total matters. Set `innerRadius={0}` for a solid pie when only the proportions matter.",
  ],
  whenNotToUse: [
    "Use a [Bar Chart](/docs/bar-chart) to compare close values. A shared baseline makes the difference between 19% and 21% easier to see.",
    "Use a stacked [Area Chart](/docs/area-chart) to show how the mix changes over time.",
    "Use a [Sunburst Chart](/docs/sunburst-chart) to break each asset class down further, for example by sector.",
  ],
  accessibility: [
    'The chart is a focusable `group` with `aria-roledescription="chart"`, named by `aria-label`',
    "Arrow keys move through the items, Home and End go to the ends, Escape clears",
    "Each keyboard move reads the item out in a polite live region",
    "The SVG is `aria-hidden`; colour is never the only cue, since every item also has a text label",
    "Under reduced motion the chart appears without its sweep",
  ],
  usage: {
    imports: 'import { PieChart } from "@/components/ui/charts/pie-chart"',
    code: `const allocation = [
  { name: "Equities", value: 472 },
  { name: "Bonds", value: 328 },
  { name: "Cash", value: 200 },
]

export function Allocation() {
  return <PieChart data={allocation} aria-label="Allocation by asset class" />
}`,
  },
  examples: [
    {
      id: "pie",
      title: "Pie",
      description:
        "`innerRadius={0}` fills the centre; the hovered slice gets a tooltip instead.",
    },
  ],
  api: [
    {
      name: "PieChart",
      props: [
        {
          name: "data",
          type: "Row[]",
          description: "One row per slice.",
          required: true,
        },
        {
          name: "nameKey",
          type: "string",
          description: "",
          default: '"name"',
        },
        {
          name: "valueKey",
          type: "string",
          description: "",
          default: '"value"',
        },
        {
          name: "colorKey",
          type: "string",
          description: "Key of a per-row colour.",
        },
        {
          name: "innerRadius",
          type: "number",
          description: "Hole size as a share of the radius.",
          default: "0.62",
        },
        {
          name: "padAngle",
          type: "number",
          description: "Gap between slices in radians.",
          default: "0.012",
        },
        {
          name: "centerLabel",
          type: "string",
          description: "Figure in the hole. Default: the total.",
        },
        {
          name: "centerCaption",
          type: "string",
          description: "",
          default: '"Total"',
        },
        {
          name: "sort",
          type: "boolean",
          description: "Largest first.",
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
