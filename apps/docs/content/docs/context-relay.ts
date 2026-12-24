import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: ["Review token limits, handoff notes and outstanding work between sessions."],
  usage: {
    imports: 'import { ContextRelay } from "@/components/ui/context-relay"',
    code: "<ContextRelay title={title} steps={steps} previous={previous} next={next} lost={lost} />",
  },
  examples: [],
  api: [
    {
      name: "ContextRelay",
      props: [
        {
          name: "title",
          type: "string",
          required: true,
        },
        {
          name: "steps",
          type: "readonly { label: string; note: string; items: string[]; tokens?: number; limit?: number; }[]",
          required: true,
        },
        {
          name: "previous",
          type: "string",
          required: true,
        },
        {
          name: "next",
          type: "string",
          required: true,
        },
        {
          name: "lost",
          type: "string",
          required: true,
        },
        { name: "class", type: "string", description: "Classes for the root element." },
      ],
    },
  ],
} satisfies ComponentDoc;
