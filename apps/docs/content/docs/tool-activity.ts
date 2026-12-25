import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: ["Inspect daily tool use in a calendar heatmap."],
  usage: {
    imports: 'import { ToolActivity } from "@/components/ui/tool-activity"',
    code: "<ToolActivity title={title} tools={tools} />",
  },
  examples: [],
  api: [
    {
      name: "ToolActivity",
      props: [
        {
          name: "title",
          type: "string",
          required: true,
        },
        {
          name: "tools",
          type: "readonly { name: string; days: readonly { date: string; calls: number }[] }[]",
          required: true,
        },
        { name: "class", type: "string", description: "Classes for the root element." },
      ],
    },
  ],
} satisfies ComponentDoc;
