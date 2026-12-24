import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: ["Route scored requests through a sequence of models and inspect escalations."],
  usage: {
    imports: 'import { ModelCascade } from "@/components/ui/model-cascade"',
    code: "<ModelCascade title={title} stages={stages} items={items} />",
  },
  examples: [],
  api: [
    {
      name: "ModelCascade",
      props: [
        {
          name: "title",
          type: "string",
          required: true,
        },
        {
          name: "stages",
          type: "readonly { label: string; threshold: number }[]",
          required: true,
        },
        {
          name: "items",
          type: "readonly { id: string; label: string; scores: number[] }[]",
          required: true,
        },
        { name: "class", type: "string", description: "Classes for the root element." },
      ],
    },
  ],
} satisfies ComponentDoc;
