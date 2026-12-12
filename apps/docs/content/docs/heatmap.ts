import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: [
    "One value per day over months: daily P&L, trades per day, fills",
    "Spotting weekly patterns, since each row is a weekday",
  ],
  whenNotToUse: [
    "Exact values matter more than patterns: use [Bar Chart](/docs/bar-chart)",
    "Less than a few weeks of data",
  ],
  accessibility: [
    "The calendar is a focusable `group`; arrows move by day (Up, Down) and by week (Left, Right), Home and End go to the ends",
    "Each keyboard move reads the date and value in a polite live region",
    "Shades come with a legend, and every cell's value is in the tooltip and announcement, so colour is not the only cue",
  ],
  usage: {
    imports: 'import { Heatmap } from "@/components/ui/charts/heatmap"',
    code: '<Heatmap data={days} scale="diverging" aria-label="Daily P&L" />',
  },
  examples: [
    {
      id: "sequential",
      title: "Sequential",
      description: "One colour, shaded by size, with weeks starting on Sunday.",
    },
  ],
  notes: [
    {
      title: "Missing days",
      body: "Days without a row draw as empty cells. Days before the first row in its week are blank.",
    },
  ],
  api: [
    {
      name: "Heatmap",
      props: [
        {
          name: "data",
          type: "Row[]",
          description: "One row per day.",
          required: true,
        },
        {
          name: "dateKey",
          type: "string",
          description: "",
          default: '"date"',
        },
        {
          name: "valueKey",
          type: "string",
          description: "",
          default: '"value"',
        },
        {
          name: "scale",
          type: '"sequential" | "diverging"',
          description: "One colour by size, or gains and losses apart.",
          default: '"sequential"',
        },
        {
          name: "color",
          type: "string",
          description: "Sequential colour.",
          default: "var(--chart-1)",
        },
        {
          name: "levels",
          type: "number",
          description: "Shades per side.",
          default: "4",
        },
        {
          name: "weekStart",
          type: "0 | 1",
          description: "Sunday or Monday.",
          default: "1",
        },
        {
          name: "gap",
          type: "number",
          description: "Gap between cells in px.",
          default: "3",
        },
        {
          name: "maxCellSize",
          type: "number",
          description: "Largest cell in px.",
          default: "16",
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
