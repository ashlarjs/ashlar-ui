import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: [
    "Inspect collaborator positions and proposed insertions without editing the document.",
  ],
  usage: {
    imports: 'import { AgentCursors } from "@/components/ui/agent-cursors"',
    code: "<AgentCursors title={title} text={text} cursors={cursors} />",
  },
  examples: [],
  api: [
    {
      name: "AgentCursors",
      props: [
        {
          name: "title",
          type: "string",
          required: true,
        },
        {
          name: "text",
          type: "string",
          required: true,
        },
        {
          name: "cursors",
          type: "readonly { id: string; name: string; offset: number; suggestion: string }[]",
          required: true,
        },
        {
          name: "onInspect",
          type: "(id: string) => void",
        },
        { name: "class", type: "string", description: "Classes for the root element." },
      ],
    },
  ],
} satisfies ComponentDoc;
