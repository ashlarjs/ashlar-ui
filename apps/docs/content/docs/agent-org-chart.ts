import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: ["Select a team member to trace ownership and escalation paths."],
  usage: {
    imports: 'import { AgentOrgChart } from "@/components/ui/agent-org-chart"',
    code: "<AgentOrgChart title={title} members={members} />",
  },
  examples: [],
  api: [
    {
      name: "AgentOrgChart",
      props: [
        {
          name: "title",
          type: "string",
          required: true,
        },
        {
          name: "members",
          type: "readonly { id: string; label: string; owner?: string; role: string; detail?: string }[]",
          required: true,
        },
        { name: "class", type: "string", description: "Classes for the root element." },
      ],
    },
  ],
  accessibility: ["Tab to a node and press Enter or Space to inspect its connections."],
} satisfies ComponentDoc;
