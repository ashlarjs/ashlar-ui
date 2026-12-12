import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: [
    "Progress toward a few targets at once: risk limits used, goals hit",
    "Each ring has its own maximum",
  ],
  whenNotToUse: [
    "One value: use [Gauge](/docs/gauge)",
    "Parts of a whole: use [Pie Chart](/docs/pie-chart)",
  ],
  accessibility: [
    'The chart is a focusable `group` with `aria-roledescription="chart"`, named by `aria-label`',
    "Arrow keys move through the items, Home and End go to the ends, Escape clears",
    "Each keyboard move reads the item out in a polite live region",
    "The SVG is `aria-hidden`; colour is never the only cue, since every item also has a text label",
    "Under reduced motion the chart appears without its sweep",
  ],
  usage: {
    imports: 'import { RingChart } from "@/components/ui/charts/ring-chart"',
    code: '<RingChart data={[{ name: "Margin used", value: 55 }]} aria-label="Risk limits used" />',
  },
  examples: [],
  api: [
    {
      name: "RingChart",
      props: [
        {
          name: "data",
          type: "Row[]",
          description: "One row per ring, outermost first.",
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
          name: "max",
          type: "number | string",
          description: "Full-circle value, or the key of each row's own.",
          default: "100",
        },
        {
          name: "thickness",
          type: "number",
          description: "Ring thickness as a share of its step.",
          default: "0.72",
        },
        {
          name: "formatValue",
          type: "(value: number, max: number) => string",
          description: "Default: a percentage.",
        },
        {
          name: "showLegend",
          type: "boolean",
          description: "",
          default: "true",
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
