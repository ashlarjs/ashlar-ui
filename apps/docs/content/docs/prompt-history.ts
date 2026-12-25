import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: ["Return to a previous prompt and explore alternate versions."],
  usage: {
    imports: 'import { PromptHistory } from "@/components/ui/prompt-history"',
    code: "<PromptHistory nodes={nodes} activeLeafId={activeLeafId} labels={labels} onSelectNode={onSelectNode} onBranchEdit={onBranchEdit} />",
  },
  examples: [],
  api: [
    {
      name: "PromptHistory",
      props: [
        {
          name: "nodes",
          type: "PromptNode[]",
          required: true,
        },
        {
          name: "activeLeafId",
          type: "string",
          required: true,
        },
        {
          name: "labels",
          type: "PromptHistoryLabels",
          required: true,
        },
        {
          name: "onSelectNode",
          type: "(nodeId: string) => void",
          required: true,
        },
        {
          name: "onBranchEdit",
          type: "(sourceNodeId: string, nextText: string) => void",
          required: true,
        },
        { name: "class", type: "string", description: "Classes for the root element." },
      ],
    },
    {
      name: "PromptNode",
      props: [
        {
          name: "id",
          type: "string",
          required: true,
        },
        {
          name: "parentId",
          type: "string | null",
          required: true,
        },
        {
          name: "text",
          type: "string",
          required: true,
        },
        {
          name: "timestamp",
          type: "string",
        },
        {
          name: "responseSummary",
          type: "string",
        },
      ],
    },
    {
      name: "PromptHistoryLabels",
      props: [
        {
          name: "heading",
          type: "string",
          required: true,
        },
        {
          name: "active",
          type: "string",
          required: true,
        },
        {
          name: "faded",
          type: "string",
          required: true,
        },
        {
          name: "edit",
          type: "string",
          required: true,
        },
        {
          name: "saveBranch",
          type: "string",
          required: true,
        },
        {
          name: "cancel",
          type: "string",
          required: true,
        },
        {
          name: "switchBranch",
          type: "string",
          required: true,
        },
        {
          name: "editPlaceholder",
          type: "string",
          required: true,
        },
        {
          name: "versionTag",
          type: "(v: number) => string",
          required: true,
        },
        {
          name: "branchCount",
          type: "(count: number) => string",
          required: true,
        },
        {
          name: "empty",
          type: "string",
          required: true,
        },
      ],
    },
  ],
} satisfies ComponentDoc;
