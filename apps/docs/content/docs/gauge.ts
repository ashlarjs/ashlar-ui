import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: [
    "One value against a known range: margin used, a risk score",
    "Coloured ranges that say when to worry",
  ],
  whenNotToUse: [
    "Several values: use [Ring Chart](/docs/ring-chart)",
    "A value over time: use [Line Chart](/docs/line-chart)",
  ],
  accessibility: [
    'It is a `role="meter"` with `aria-valuemin`, `aria-valuemax`, `aria-valuenow` and a formatted `aria-valuetext`',
    "It is not interactive, so it takes no focus",
    "Under reduced motion the value appears without the sweep",
  ],
  usage: {
    imports: 'import { Gauge } from "@/components/ui/charts/gauge"',
    code: '<Gauge value={63} label="Margin used" formatValue={(v) => `${v}%`} />',
  },
  examples: [],
  api: [
    {
      name: "Gauge",
      props: [
        {
          name: "value",
          type: "number",
          description: "",
          required: true,
        },
        {
          name: "min",
          type: "number",
          description: "",
          default: "0",
        },
        {
          name: "max",
          type: "number",
          description: "",
          default: "100",
        },
        {
          name: "bands",
          type: "{ to: number; color: string; label?: string }[]",
          description:
            "Coloured ranges; the arc takes the colour of the range the value is in.",
        },
        {
          name: "color",
          type: "string",
          description: "Arc colour.",
          default: "var(--chart-1)",
        },
        {
          name: "sweep",
          type: "number",
          description: "Sweep in degrees.",
          default: "240",
        },
        {
          name: "thickness",
          type: "number",
          description: "Track thickness as a share of the radius.",
          default: "0.16",
        },
        {
          name: "label",
          type: "string",
          description: "Caption under the value.",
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
