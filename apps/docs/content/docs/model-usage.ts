import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: [
    "Compare model calls, tokens and spend across groups, then open a group to see its models.",
  ],
  usage: {
    imports: 'import { ModelUsage } from "@/components/ui/model-usage"',
    code: "<ModelUsage rows={rows} labels={labels} format={format} />",
  },
  examples: [],
  api: [
    {
      name: "ModelUsage",
      props: [
        {
          name: "rows",
          type: "readonly ModelUsageRow[]",
          required: true,
        },
        {
          name: "labels",
          type: 'Record<Metric | "title", string>',
          required: true,
        },
        {
          name: "format",
          type: "(amount: number, metric: Metric) => string",
          required: true,
        },
        { name: "class", type: "string", description: "Classes for the root element." },
      ],
    },
    {
      name: "ModelUsageRow",
      props: [
        {
          name: "group",
          type: "string",
          required: true,
        },
        {
          name: "model",
          type: "string",
          required: true,
        },
        {
          name: "tokens",
          type: "number",
          required: true,
        },
        {
          name: "calls",
          type: "number",
          required: true,
        },
        {
          name: "spend",
          type: "number",
          required: true,
        },
      ],
    },
  ],
} satisfies ComponentDoc;
