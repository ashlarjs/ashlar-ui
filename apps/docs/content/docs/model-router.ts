import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: ["Switch routing strategies to compare traffic shares and expected unit cost."],
  usage: {
    imports: 'import { ModelRouter } from "@/components/ui/model-router"',
    code: "<ModelRouter title={title} strategies={strategies} format={format} gateway={gateway} />",
  },
  examples: [],
  api: [
    {
      name: "ModelRouter",
      props: [
        {
          name: "title",
          type: "string",
          required: true,
        },
        {
          name: "strategies",
          type: "readonly { label: string; models: readonly { id: string; label: string; requests: number; rate: number }[]; }[]",
          required: true,
        },
        {
          name: "format",
          type: "(cost: number) => string",
          required: true,
        },
        {
          name: "gateway",
          type: "string",
          required: true,
        },
        { name: "class", type: "string", description: "Classes for the root element." },
      ],
    },
  ],
  accessibility: ["Tab to a node and press Enter or Space to inspect its connections."],
} satisfies ComponentDoc;
