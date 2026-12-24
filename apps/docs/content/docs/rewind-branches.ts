import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: ["Start a new attempt at a previous branch while preserving earlier paths."],
  usage: {
    imports: 'import { RewindBranches } from "@/components/ui/rewind-branches"',
    code: "<RewindBranches title={title} steps={steps} onRewind={onRewind} rewind={rewind} />",
  },
  examples: [],
  api: [
    {
      name: "RewindBranches",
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
