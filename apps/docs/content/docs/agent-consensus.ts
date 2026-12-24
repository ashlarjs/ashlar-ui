import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: ["Compare votes across rounds, inspect disagreements and review each rationale."],
  usage: {
    imports: 'import { AgentConsensus } from "@/components/ui/agent-consensus"',
    code: "<AgentConsensus title={title} rounds={rounds} />",
  },
  examples: [],
  api: [
    {
      name: "AgentConsensus",
      props: [
        {
          name: "title",
          type: "string",
          required: true,
        },
        {
          name: "rounds",
          type: "readonly { label: string; votes: { name: string; choice: string; why: string }[] }[]",
          required: true,
        },
        { name: "class", type: "string", description: "Classes for the root element." },
      ],
    },
  ],
} satisfies ComponentDoc;
