import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: ["Switch reporting periods and compare ranked contributions."],
  usage: {
    imports: 'import { CompactBreakdown } from "@/components/ui/compact-breakdown"',
    code: "<CompactBreakdown title={title} periods={periods} format={format} />",
  },
  examples: [],
  api: [
    {
      name: "CompactBreakdown",
      props: [
        {
          name: "title",
          type: "string",
          required: true,
        },
        {
          name: "periods",
          type: "readonly { label: string; items: readonly Part[] }[]",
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
