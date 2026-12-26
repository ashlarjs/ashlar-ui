import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: ["Show which tools an agent can use where there is no room for their names."],
  whenNotToUse: ["One logo beside its name: use `BrandIcon`."],
  usage: {
    imports: 'import { ToolStack } from "@/components/ui/tool-stack"',
    code: '<ToolStack tools={[{ name: "Mail", icon: MailIcon }, { name: "Wiki" }]} />',
  },
  examples: [],
  api: [
    {
      name: "ToolStack",
      extends: "span",
      props: [
        {
          name: "tools",
          type: "readonly AgentTool[]",
          required: true,
          description: "`{ name, icon? }`. Without an icon, the name's first letter shows.",
        },
        {
          name: "max",
          type: "number",
          default: "3",
          description: "How many show before the rest becomes +N.",
        },
      ],
    },
    {
      name: "ToolMark",
      props: [
        {
          name: "tool",
          type: "AgentTool",
          required: true,
          description: "One tool's mark, for use beside its name.",
        },
        { name: "class", type: "string" },
      ],
    },
  ],
  accessibility: ["Reads as one image that names every tool, including those behind +N."],
} satisfies ComponentDoc;
