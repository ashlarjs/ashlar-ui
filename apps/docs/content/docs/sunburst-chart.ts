import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: [
    "A hierarchy by size: book exposure by asset class, then sector, then instrument",
    "Seeing a part's share of its parent and of the whole at once",
  ],
  whenNotToUse: [
    "A flat list: use [Pie Chart](/docs/pie-chart)",
    "More than three or four levels: outer rings get thin",
  ],
  accessibility: [
    'The chart is a focusable `group` with `aria-roledescription="chart"`, named by `aria-label`',
    "Arrow keys move through the items, Home and End go to the ends, Escape clears",
    "Each keyboard move reads the segment's full path, value and share of the total",
    "Pointing at a segment lights it and its ancestors",
  ],
  usage: {
    imports:
      'import { SunburstChart } from "@/components/ui/charts/sunburst-chart"',
    code: '<SunburstChart data={{ name: "Book", children: [...] }} aria-label="Exposure" />',
  },
  examples: [],
  notes: [
    {
      title: "Colour",
      body: "Each top-level branch takes a palette colour; deeper rings keep it and grow lighter.",
    },
  ],
  api: [
    {
      name: "SunburstChart",
      props: [
        {
          name: "data",
          type: "{ name; value?; color?; children? }",
          description: "The root; branches add up their children.",
          required: true,
        },
        {
          name: "padAngle",
          type: "number",
          description: "",
          default: "0.006",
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
