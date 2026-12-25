import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: ["Track layer transfers, verification and remaining time for a model download."],
  usage: {
    imports: 'import { ModelPull } from "@/components/ui/model-pull"',
    code: "<ModelPull title={title} layers={layers} bytesPerSecond={bytesPerSecond} format={format} eta={eta} retry={retry} onRetry={onRetry} />",
  },
  examples: [],
  api: [
    {
      name: "ModelPull",
      props: [
        {
          name: "title",
          type: "string",
          required: true,
        },
        {
          name: "layers",
          type: "readonly { id: string; label: string; bytes: number; total: number; status: string; failed?: boolean; }[]",
          required: true,
        },
        {
          name: "bytesPerSecond",
          type: "number",
          required: true,
        },
        {
          name: "format",
          type: "(n: number) => string",
          required: true,
        },
        {
          name: "eta",
          type: "(seconds: number) => string",
          required: true,
        },
        {
          name: "retry",
          type: "string",
          required: true,
        },
        {
          name: "onRetry",
          type: "(id: string) => void",
          required: true,
        },
        { name: "class", type: "string", description: "Classes for the root element." },
      ],
    },
  ],
} satisfies ComponentDoc;
