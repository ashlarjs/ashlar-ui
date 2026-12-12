import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: [
    "Cyclic categories: hours of the trading day, months of the year",
    "A compact overview where the circle itself means a cycle",
  ],
  whenNotToUse: [
    "Precise comparison: lengths on a circle are harder to read, use [Bar Chart](/docs/bar-chart)",
  ],
  accessibility: [
    'The chart is a focusable `group` with `aria-roledescription="chart"`, named by `aria-label`',
    "Arrow keys move through the items, Home and End go to the ends, Escape clears",
    "Each keyboard move reads the item out in a polite live region",
    "The SVG is `aria-hidden`; colour is never the only cue, since every item also has a text label",
    "Under reduced motion the chart appears without its sweep",
  ],
  usage: {
    imports:
      'import { RadialChart } from "@/components/ui/charts/radial-chart"',
    code: '<RadialChart data={hours} aria-label="Fills by hour" />',
  },
  examples: [],
  api: [
    {
      name: "RadialChart",
      props: [
        {
          name: "data",
          type: "Row[]",
          description: "One row per bar, clockwise from the top.",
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
          name: "color",
          type: 'string | "palette"',
          description: "",
          default: "var(--chart-1)",
        },
        {
          name: "fillBy",
          type: "(row, index) => string",
          description: "",
        },
        {
          name: "innerRadius",
          type: "number",
          description: "Empty centre as a share of the radius.",
          default: "0.3",
        },
        {
          name: "showLabels",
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
