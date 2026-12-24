import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: ["Trace confirmed causes back to a failed operation and dim dismissed hypotheses."],
  usage: {
    imports: 'import { RootCauseTree } from "@/components/ui/root-cause-tree"',
    code: "<RootCauseTree title={title} causes={causes} />",
  },
  examples: [],
  api: [
    {
      name: "RootCauseTree",
      props: [
        {
          name: "title",
          type: "string",
          required: true,
        },
        {
          name: "causes",
          type: 'readonly (DiagramNode & { parent?: string; result: "confirmed" | "dismissed" | "open"; })[]',
          required: true,
        },
        { name: "class", type: "string", description: "Classes for the root element." },
      ],
    },
  ],
  accessibility: ["Tab to a node and press Enter or Space to inspect its connections."],
} satisfies ComponentDoc;
