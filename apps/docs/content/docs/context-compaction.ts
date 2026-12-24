import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: ["Preview context savings and request compaction."],
  usage: {
    imports: 'import { ContextCompaction } from "@/components/ui/context-compaction"',
    code: "<ContextCompaction title={title} items={items} limit={limit} compact={compact} onCompact={onCompact} summarySize={summarySize} format={format} />",
  },
  examples: [],
  api: [
    {
      name: "ContextCompaction",
      props: [
        {
          name: "title",
          type: "string",
          required: true,
        },
        {
          name: "items",
          type: "readonly (Part & { removable?: boolean })[]",
          required: true,
        },
        {
          name: "limit",
          type: "number",
          required: true,
        },
        {
          name: "compact",
          type: "string",
          required: true,
        },
        {
          name: "onCompact",
          type: "() => void",
          required: true,
        },
        {
          name: "summarySize",
          type: "number",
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
