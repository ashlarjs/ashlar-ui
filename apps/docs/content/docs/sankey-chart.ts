import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: [
    "Amounts flowing between stages: capital from accounts to products to regions",
    "Where totals split and merge",
  ],
  whenNotToUse: [
    "A single chain of stages: use [Funnel Chart](/docs/funnel-chart)",
    "More than about 30 nodes: links tangle",
  ],
  accessibility: [
    'The chart is a focusable `group` with `aria-roledescription="chart"`, named by `aria-label`',
    "Arrow keys move through the items, Home and End go to the ends, Escape clears",
    "Each keyboard move reads a node and every flow into and out of it, with amounts and the other ends' names",
    "Pointing at a node lights its links and dims the rest",
  ],
  usage: {
    imports:
      'import { SankeyChart } from "@/components/ui/charts/sankey-chart"',
    code: '<SankeyChart\n  nodes={[{ id: "main" }, { id: "equities" }]}\n  links={[{ source: "main", target: "equities", value: 420 }]}\n  aria-label="Capital flows"\n/>',
  },
  examples: [],
  api: [
    {
      name: "SankeyChart",
      props: [
        {
          name: "nodes",
          type: "{ id: string; label?: string; color?: string }[]",
          description: "",
          required: true,
        },
        {
          name: "links",
          type: "{ source: string; target: string; value: number }[]",
          description: "",
          required: true,
        },
        {
          name: "nodeWidth",
          type: "number",
          description: "",
          default: "12",
        },
        {
          name: "nodePadding",
          type: "number",
          description: "",
          default: "14",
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
