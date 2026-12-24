import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: ["Explore context by weight and inspect individual sources."],
  usage: {
    imports: 'import { ContextMap } from "@/components/ui/context-map"',
    code: "<ContextMap title={title} items={items} format={format} />",
  },
  examples: [],
  api: [
    {
      name: "ContextMap",
      props: [
        {
          name: "title",
          type: "string",
          required: true,
        },
        {
          name: "items",
          type: "readonly Tile[]",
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
      name: "Tile",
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
        {
          name: "owner",
          type: "string",
        },
      ],
    },
  ],
} satisfies ComponentDoc;
