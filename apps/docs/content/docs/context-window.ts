import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: ["Inspect token usage, remove optional items and request a summary."],
  usage: {
    imports: 'import { ContextWindow } from "@/components/ui/context-window"',
    code: "<ContextWindow title={title} items={items} limit={limit} compact={compact} onCompact={onCompact} remove={remove} onRemove={onRemove} format={format} />",
  },
  examples: [
    {
      id: "summary-preview",
      title: "Summary preview",
      description:
        "`summarySize` shows the size before and after a summary. Leave out `onRemove` when items are fixed.",
    },
  ],
  api: [
    {
      name: "ContextWindow",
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
          name: "remove",
          type: "string",
        },
        {
          name: "onRemove",
          type: "(id: string) => void",
        },
        {
          name: "format",
          type: "(n: number) => string",
          required: true,
        },
        {
          name: "summarySize",
          type: "number",
          description: "Expected size after a summary.",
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
