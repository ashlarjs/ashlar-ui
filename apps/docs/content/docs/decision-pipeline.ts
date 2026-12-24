import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: ["Inspect typed inputs, outputs and cumulative spend at each pipeline stage."],
  usage: {
    imports: 'import { DecisionPipeline } from "@/components/ui/decision-pipeline"',
    code: "<DecisionPipeline title={title} steps={steps} format={format} />",
  },
  examples: [],
  api: [
    {
      name: "DecisionPipeline",
      props: [
        {
          name: "title",
          type: "string",
          required: true,
        },
        {
          name: "steps",
          type: "readonly { label: string; input: string; output: string; type: string; cost: number; model: string; }[]",
          required: true,
        },
        {
          name: "format",
          type: "(n: number) => string",
          required: true,
        },
        { name: "class", type: "string", description: "Classes for the root element." },
      ],
    },
  ],
} satisfies ComponentDoc;
