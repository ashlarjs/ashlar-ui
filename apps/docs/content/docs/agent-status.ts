import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: ["Show what an agent is doing, in the same words and colours everywhere."],
  whenNotToUse: ["A status of something else, or your own words: use `Badge`."],
  usage: {
    imports: 'import { AgentStatus } from "@/components/ui/agent-status"',
    code: '<AgentStatus status="working" />',
  },
  examples: [],
  api: [
    {
      name: "AgentStatus",
      extends: "span",
      props: [
        {
          name: "status",
          type: '"working" | "waiting" | "failed" | "done" | "idle"',
          required: true,
        },
        { name: "size", type: '"sm" | "default"', default: '"sm"' },
        {
          name: "labels",
          type: 'Partial<UiMessages["agentStatus"]>',
          description: "Overrides the status words.",
        },
      ],
    },
  ],
  accessibility: ["The status is always a word, never only a colour."],
} satisfies ComponentDoc;
