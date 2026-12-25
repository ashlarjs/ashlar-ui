import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: ["Choose an edit for each conflict before submitting a merge."],
  usage: {
    imports: 'import { ConflictRadar } from "@/components/ui/conflict-radar"',
    code: "<ConflictRadar title={title} files={files} agents={agents} merge={merge} onMerge={onMerge} />",
  },
  examples: [],
  api: [
    {
      name: "ConflictRadar",
      props: [
        {
          name: "title",
          type: "string",
          required: true,
        },
        {
          name: "files",
          type: "readonly { id: string; name: string; edits: Record<string, string> }[]",
          required: true,
        },
        {
          name: "agents",
          type: "readonly string[]",
          required: true,
        },
        {
          name: "merge",
          type: "string",
          required: true,
        },
        {
          name: "onMerge",
          type: "(choices: Record<string, string>) => void",
          required: true,
        },
        { name: "class", type: "string", description: "Classes for the root element." },
      ],
    },
  ],
} satisfies ComponentDoc;
