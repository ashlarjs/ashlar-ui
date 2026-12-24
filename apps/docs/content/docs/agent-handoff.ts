import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: [
    "Compare the information passed between workers and detect dropped context.",
    "Compare token use with the limit at each handoff.",
  ],
  usage: {
    imports: 'import { AgentHandoff } from "@/components/ui/agent-handoff"',
    code: "<AgentHandoff title={title} steps={steps} previous={previous} next={next} lost={lost} />",
  },
  examples: [],
  api: [
    {
      name: "AgentHandoff",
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
