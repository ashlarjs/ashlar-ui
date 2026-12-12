import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: [
    "A trend beside a figure: watchlists, stat cards, table cells",
    'Daily gains and losses as a strip of bars with `variant="bar"`',
  ],
  whenNotToUse: [
    "People need to read values off it: use [Line Chart](/docs/line-chart) with axes",
    "Comparing series: sparklines share no scale",
  ],
  accessibility: [
    'It is a `role="img"` whose label is your `aria-label` followed by the first, last, low and high values and the change',
    "It is not focusable; the hover readout is for pointers only, and the label carries the same facts",
  ],
  usage: {
    imports: 'import { Sparkline } from "@/components/ui/charts/sparkline"',
    code: '<Sparkline data={[101, 103, 99, 106]} aria-label="ALPHA, 4 sessions" />',
  },
  examples: [
    {
      id: "bars",
      title: "Bars",
      description: '`variant="bar"` colours each bar by sign.',
    },
  ],
  notes: [
    {
      title: "Colour",
      body: "By default the line is green when the series ends above where it started and red when below. Pass `color` or `trendColor={false}` to choose.",
    },
  ],
  api: [
    {
      name: "Sparkline",
      props: [
        {
          name: "data",
          type: "number[] | Row[]",
          description: "Numbers, or rows with `dataKey`.",
          required: true,
        },
        {
          name: "dataKey",
          type: "string",
          description: "",
          default: '"value"',
        },
        {
          name: "variant",
          type: '"line" | "area" | "bar"',
          description: "",
          default: '"area"',
        },
        {
          name: "color",
          type: "string",
          description: "Fixed colour.",
        },
        {
          name: "trendColor",
          type: "boolean",
          description: "Colour by trend.",
          default: "true",
        },
        {
          name: "height",
          type: "number",
          description: "Height in px; width follows the container.",
          default: "32",
        },
        {
          name: "width",
          type: "number",
          description: "Fixed width in px.",
        },
        {
          name: "endDot",
          type: "boolean",
          description: "Dot at the last point.",
          default: "true",
        },
        {
          name: "interactive",
          type: "boolean",
          description: "Hover readout.",
          default: "true",
        },
        {
          name: "includeZero",
          type: "boolean",
          description: "Include zero on the value axis.",
        },
        {
          name: "formatValue",
          type: "(value: number) => string",
          description: "",
        },
        {
          name: "aria-label",
          type: "string",
          description: "What the trend is of; the summary is appended.",
        },
      ],
    },
  ],
} satisfies ComponentDoc;
