import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: [
    "Items dropping out across ordered stages: signals to fills, leads to accounts",
    "Showing each stage's conversion from the one before",
  ],
  whenNotToUse: [
    "Stages that aren't a subset of the previous one: use [Bar Chart](/docs/bar-chart)",
    "Flows that split and merge: use [Sankey Chart](/docs/sankey-chart)",
  ],
  accessibility: [
    'The chart is a focusable `group` with `aria-roledescription="chart"`, named by `aria-label`',
    "Arrow keys move through the items, Home and End go to the ends, Escape clears",
    "Each keyboard move reads the item out in a polite live region",
    "Every stage prints its value and conversion as text",
  ],
  usage: {
    imports:
      'import { FunnelChart } from "@/components/ui/charts/funnel-chart"',
    code: '<FunnelChart data={stages} aria-label="From signals to fills" />',
  },
  examples: [],
  api: [
    {
      name: "FunnelChart",
      props: [
        {
          name: "data",
          type: "Row[]",
          description: "One row per stage, widest first.",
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
          type: "string",
          description: "",
          default: "var(--chart-1)",
        },
        {
          name: "palette",
          type: "boolean",
          description: "Cycle the chart colours.",
        },
        {
          name: "gap",
          type: "number",
          description: "Gap between stages in px.",
          default: "4",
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
