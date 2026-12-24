import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: ["Check downstream dependencies before requesting an undo."],
  usage: {
    imports: 'import { AgentLedger } from "@/components/ui/agent-ledger"',
    code: "<AgentLedger title={title} changes={changes} undo={undo} blocked={blocked} onUndo={onUndo} />",
  },
  examples: [],
  api: [
    {
      name: "AgentLedger",
      props: [
        {
          name: "title",
          type: "string",
          required: true,
        },
        {
          name: "changes",
          type: "readonly { id: string; label: string; requires: readonly string[]; locked?: boolean; detail: string; }[]",
          required: true,
        },
        {
          name: "undo",
          type: "string",
          required: true,
        },
        {
          name: "blocked",
          type: "string",
          required: true,
        },
        {
          name: "onUndo",
          type: "(id: string) => void",
          required: true,
        },
        { name: "class", type: "string", description: "Classes for the root element." },
      ],
    },
  ],
} satisfies ComponentDoc;
