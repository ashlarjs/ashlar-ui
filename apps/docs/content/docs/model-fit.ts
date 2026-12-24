import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: ["Compare model sizes against available memory at different precisions."],
  usage: {
    imports: 'import { ModelFit } from "@/components/ui/model-fit"',
    code: "<ModelFit title={title} capacity={capacity} models={models} precisions={precisions} format={format} />",
  },
  examples: [],
  api: [
    {
      name: "ModelFit",
      props: [
        {
          name: "title",
          type: "string",
          required: true,
        },
        {
          name: "capacity",
          type: "number",
          required: true,
        },
        {
          name: "models",
          type: "readonly { name: string; sizes: Record<string, number> }[]",
          required: true,
        },
        {
          name: "precisions",
          type: "readonly string[]",
          required: true,
        },
        {
          name: "format",
          type: "(v: number) => string",
          required: true,
        },
        { name: "class", type: "string", description: "Classes for the root element." },
      ],
    },
  ],
} satisfies ComponentDoc;
