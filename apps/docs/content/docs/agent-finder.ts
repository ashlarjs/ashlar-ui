import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: ["Browse a nested run and preview the input and output of a selected call."],
  usage: {
    imports: 'import { AgentFinder } from "@/components/ui/agent-finder"',
    code: "<AgentFinder title={title} nodes={nodes} home={home} inputLabel={inputLabel} outputLabel={outputLabel} />",
  },
  examples: [],
  api: [
    {
      name: "AgentFinder",
      props: [
        {
          name: "title",
          type: "string",
          required: true,
        },
        {
          name: "nodes",
          type: "readonly { id: string; parent?: string; name: string; input?: string; output?: string }[]",
          required: true,
        },
        {
          name: "home",
          type: "string",
          required: true,
        },
        {
          name: "inputLabel",
          type: "string",
          required: true,
        },
        {
          name: "outputLabel",
          type: "string",
          required: true,
        },
        { name: "class", type: "string", description: "Classes for the root element." },
      ],
    },
  ],
} satisfies ComponentDoc;
