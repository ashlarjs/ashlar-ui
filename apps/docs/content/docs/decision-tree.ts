import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: ["Trace choices and their consequences before picking a path."],
  usage: {
    imports: 'import { DecisionTree } from "@/components/ui/decision-tree"',
    code: "<DecisionTree title={title} nodes={nodes} labels={labels} onSelectNode={onSelectNode} onCustomChange={onCustomChange} onChoosePath={onChoosePath} onSubmitCustom={onSubmitCustom} />",
  },
  examples: [],
  api: [
    {
      name: "DecisionTree",
      props: [
        {
          name: "title",
          type: "string",
          required: true,
        },
        {
          name: "context",
          type: "string",
        },
        {
          name: "nodes",
          type: "DecisionTreeNode[]",
          required: true,
        },
        {
          name: "selectedId",
          type: "string | null",
        },
        {
          name: "customText",
          type: "string",
        },
        {
          name: "decision",
          type: "DecisionTreeDecision | null",
        },
        {
          name: "disabled",
          type: "boolean",
        },
        {
          name: "labels",
          type: "DecisionTreeLabels",
          required: true,
        },
        {
          name: "onSelectNode",
          type: "(nodeId: string, pathIds: string[]) => void",
          required: true,
        },
        {
          name: "onCustomChange",
          type: "(text: string) => void",
          required: true,
        },
        {
          name: "onChoosePath",
          type: "(pathIds: string[], leaf: DecisionTreeNode) => void",
          required: true,
        },
        {
          name: "onSubmitCustom",
          type: "(text: string) => void",
          required: true,
        },
        {
          name: "onReset",
          type: "() => void",
        },
        { name: "class", type: "string", description: "Classes for the root element." },
      ],
    },
    {
      name: "DecisionTreeNode",
      props: [
        {
          name: "id",
          type: "string",
          required: true,
        },
        {
          name: "label",
          type: "string",
          required: true,
        },
        {
          name: "consequence",
          type: "string",
          required: true,
        },
        {
          name: "outcome",
          type: "string",
        },
        {
          name: "risk",
          type: "DecisionTreeRisk",
        },
        {
          name: "recommended",
          type: "boolean",
        },
        {
          name: "children",
          type: "DecisionTreeNode[]",
        },
      ],
    },
    {
      name: "DecisionTreeLabels",
      props: [
        {
          name: "stuckBadge",
          type: "string",
          required: true,
        },
        {
          name: "agentPick",
          type: "string",
          required: true,
        },
        {
          name: "riskHigh",
          type: "string",
          required: true,
        },
        {
          name: "riskMedium",
          type: "string",
          required: true,
        },
        {
          name: "riskLow",
          type: "string",
          required: true,
        },
        {
          name: "expandBranch",
          type: "string",
          required: true,
        },
        {
          name: "collapseBranch",
          type: "string",
          required: true,
        },
        {
          name: "selectedPathLabel",
          type: "string",
          required: true,
        },
        {
          name: "choosePath",
          type: "string",
          required: true,
        },
        {
          name: "sendCustom",
          type: "string",
          required: true,
        },
        {
          name: "customPlaceholder",
          type: "string",
          required: true,
        },
        {
          name: "customInputLabel",
          type: "string",
          required: true,
        },
        {
          name: "decidedPathStatus",
          type: "string",
          required: true,
        },
        {
          name: "decidedCustomStatus",
          type: "string",
          required: true,
        },
        {
          name: "changeAction",
          type: "string",
          required: true,
        },
        {
          name: "treeAriaLabel",
          type: "string",
          required: true,
        },
      ],
    },
  ],
} satisfies ComponentDoc;
