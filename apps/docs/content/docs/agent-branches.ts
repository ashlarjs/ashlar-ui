import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: ["Trace forks, joins and completed branches in one run."],
  usage: {
    imports: 'import { AgentBranches } from "@/components/ui/agent-branches"',
    code: "<AgentBranches title={title} steps={steps} />",
  },
  examples: [],
  api: [
    {
      name: "AgentBranches",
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
        { name: "class", type: "string", description: "Classes for the root element." },
      ],
    },
  ],
  accessibility: ["Tab to a node and press Enter or Space to inspect its connections."],
} satisfies ComponentDoc;
