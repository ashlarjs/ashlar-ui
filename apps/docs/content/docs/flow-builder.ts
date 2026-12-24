import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: ["Edit a branching workflow and inspect a test run."],
  usage: {
    imports: 'import { FlowBuilder } from "@/components/ui/flow-builder"',
    code: "<FlowBuilder nodes={nodes} />",
  },
  examples: [],
  api: [
    {
      name: "FlowBuilder",
      props: [
        {
          name: "nodes",
          type: "FlowNode[]",
          required: true,
        },
        {
          name: "trace",
          type: "FlowTrace",
        },
        {
          name: "labels",
          type: "Partial<FlowBuilderLabels>",
        },
        {
          name: "onInsertNode",
          type: '(target: FlowInsertTarget, kind: "action" | "condition", title: string) => void',
        },
        {
          name: "onRenameNode",
          type: "(nodeId: string, title: string) => void",
        },
        {
          name: "onDeleteNode",
          type: "(nodeId: string) => void",
        },
        {
          name: "onRenameBranch",
          type: "(nodeId: string, branchId: string, name: string) => void",
        },
        {
          name: "onTestRun",
          type: "() => void",
        },
        {
          name: "class",
          type: "string",
        },
      ],
    },
    {
      name: "FlowBranch",
      props: [
        {
          name: "id",
          type: "string",
          required: true,
        },
        {
          name: "name",
          type: "string",
          required: true,
        },
        {
          name: "nodes",
          type: "FlowNode[]",
          required: true,
        },
      ],
    },
    {
      name: "FlowNode",
      props: [
        {
          name: "id",
          type: "string",
          required: true,
        },
        {
          name: "kind",
          type: "FlowNodeKind",
          required: true,
        },
        {
          name: "title",
          type: "string",
          required: true,
        },
        {
          name: "detail",
          type: "string",
        },
        {
          name: "branches",
          type: "FlowBranch[]",
        },
      ],
    },
    {
      name: "FlowTrace",
      props: [
        {
          name: "running",
          type: "boolean",
          required: true,
        },
        {
          name: "activeNodeId",
          type: "string",
        },
        {
          name: "activeEdgeKey",
          type: "string",
        },
        {
          name: "visitedNodeIds",
          type: "string[]",
          required: true,
        },
        {
          name: "visitedEdgeKeys",
          type: "string[]",
          required: true,
        },
      ],
    },
    {
      name: "FlowInsertTarget",
      props: [
        {
          name: "branchId",
          type: "string | null",
          required: true,
        },
        {
          name: "index",
          type: "number",
          required: true,
        },
      ],
    },
    {
      name: "FlowBuilderLabels",
      props: [
        {
          name: "heading",
          type: "string",
          required: true,
        },
        {
          name: "testRun",
          type: "string",
          required: true,
        },
        {
          name: "running",
          type: "string",
          required: true,
        },
        {
          name: "addStep",
          type: "string",
          required: true,
        },
        {
          name: "addAction",
          type: "string",
          required: true,
        },
        {
          name: "addCondition",
          type: "string",
          required: true,
        },
        {
          name: "deleteStep",
          type: "string",
          required: true,
        },
        {
          name: "stepPlaceholder",
          type: "string",
          required: true,
        },
        {
          name: "confirmAdd",
          type: "string",
          required: true,
        },
        {
          name: "cancel",
          type: "string",
          required: true,
        },
        {
          name: "triggerTag",
          type: "string",
          required: true,
        },
        {
          name: "actionTag",
          type: "string",
          required: true,
        },
        {
          name: "conditionTag",
          type: "string",
          required: true,
        },
      ],
    },
  ],
} satisfies ComponentDoc;
