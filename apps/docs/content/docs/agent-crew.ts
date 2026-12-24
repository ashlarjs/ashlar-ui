import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: ["See the context, tools and current assignment of each delegated worker."],
  usage: {
    imports: 'import { AgentCrew } from "@/components/ui/agent-crew"',
    code: "<AgentCrew title={title} crew={crew} />",
  },
  examples: [],
  api: [
    {
      name: "AgentCrew",
      props: [
        {
          name: "title",
          type: "string",
          required: true,
        },
        {
          name: "crew",
          type: "readonly { id: string; label: string; lead?: string; task: string; tools: readonly string[]; context: string; running?: boolean; }[]",
          required: true,
        },
        { name: "class", type: "string", description: "Classes for the root element." },
      ],
    },
  ],
  accessibility: ["Tab to a node and press Enter or Space to inspect its connections."],
} satisfies ComponentDoc;
