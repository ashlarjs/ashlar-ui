import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: ["Select a saved step to inspect it and request a new run from that checkpoint."],
  usage: {
    imports: 'import { AgentCheckpoints } from "@/components/ui/agent-checkpoints"',
    code: "<AgentCheckpoints title={title} steps={steps} onRewind={onRewind} rewind={rewind} />",
  },
  examples: [],
  api: [
    {
      name: "AgentCheckpoints",
      props: [
        {
          name: "title",
          type: "string",
          required: true,
        },
        {
          name: "steps",
          type: "readonly (DiagramNode & { parents: readonly string[]; previous?: boolean })[]",
          required: true,
        },
        {
          name: "onRewind",
          type: "(id: string) => void",
          required: true,
        },
        {
          name: "rewind",
          type: "string",
          required: true,
        },
        { name: "class", type: "string", description: "Classes for the root element." },
      ],
    },
  ],
  accessibility: ["Tab to a node and press Enter or Space to inspect its connections."],
} satisfies ComponentDoc;
