import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: ["Follow the current state and count repeated transitions, including self-loops."],
  usage: {
    imports: 'import { AgentStateMachine } from "@/components/ui/agent-state-machine"',
    code: "<AgentStateMachine title={title} states={states} history={history} />",
  },
  examples: [],
  api: [
    {
      name: "AgentStateMachine",
      props: [
        {
          name: "title",
          type: "string",
          required: true,
        },
        {
          name: "states",
          type: "readonly DiagramNode[]",
          required: true,
        },
        {
          name: "history",
          type: "readonly string[]",
          required: true,
        },
        { name: "class", type: "string", description: "Classes for the root element." },
      ],
    },
  ],
  accessibility: ["Tab to a node and press Enter or Space to inspect its connections."],
} satisfies ComponentDoc;
