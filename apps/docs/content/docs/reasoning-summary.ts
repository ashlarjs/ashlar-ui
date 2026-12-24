import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: ["Review visible milestones, model labels and duration per step."],
  usage: {
    imports: 'import { ReasoningSummary } from "@/components/ui/reasoning-summary"',
    code: "<ReasoningSummary title={title} steps={steps} format={format} />",
  },
  examples: [],
  api: [
    {
      name: "ReasoningSummary",
      props: [
        {
          name: "title",
          type: "string",
          required: true,
        },
        {
          name: "steps",
          type: "readonly Part[]",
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
    {
      name: "Part",
      props: [
        {
          name: "id",
          type: "string",
          required: true,
        },
        {
          name: "label",
          type: "string",
          required: true,
        },
        {
          name: "value",
          type: "number",
          required: true,
        },
        {
          name: "detail",
          type: "string",
        },
      ],
    },
  ],
} satisfies ComponentDoc;
