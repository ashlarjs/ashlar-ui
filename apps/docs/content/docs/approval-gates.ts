import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: ["Review pending requests and their changes in order."],
  usage: {
    imports: 'import { ApprovalGates } from "@/components/ui/approval-gates"',
    code: "<ApprovalGates runLabel={runLabel} items={items} labels={labels} onApprove={onApprove} onReject={onReject} onChange={onChange} />",
  },
  examples: [],
  api: [
    {
      name: "ApprovalGates",
      props: [
        {
          name: "runLabel",
          type: "string",
          required: true,
        },
        {
          name: "items",
          type: "ApprovalGateItem[]",
          required: true,
        },
        {
          name: "labels",
          type: "ApprovalGatesLabels",
          required: true,
        },
        {
          name: "onApprove",
          type: "(id: string) => void",
          required: true,
        },
        {
          name: "onReject",
          type: "(id: string) => void",
          required: true,
        },
        {
          name: "onChange",
          type: "(id: string, payload: GateChangePayload) => void",
          required: true,
        },
        {
          name: "class",
          type: "string",
        },
      ],
    },
    {
      name: "GateDiffLine",
      props: [
        {
          name: "type",
          type: '"context" | "add" | "remove"',
          required: true,
        },
        {
          name: "text",
          type: "string",
          required: true,
        },
        {
          name: "oldLine",
          type: "number",
        },
        {
          name: "newLine",
          type: "number",
        },
      ],
    },
    {
      name: "GateArg",
      props: [
        {
          name: "key",
          type: "string",
          required: true,
        },
        {
          name: "value",
          type: "string",
          required: true,
        },
        {
          name: "editable",
          type: "boolean",
        },
      ],
    },
    {
      name: "ApprovalGateItem",
      props: [
        {
          name: "id",
          type: "string",
          required: true,
        },
        {
          name: "tool",
          type: "string",
          required: true,
        },
        {
          name: "title",
          type: "string",
          required: true,
        },
        {
          name: "reason",
          type: "string",
        },
        {
          name: "risk",
          type: "GateRisk",
          required: true,
        },
        {
          name: "status",
          type: "GateStatus",
          required: true,
        },
        {
          name: "kind",
          type: '"diff" | "args"',
          required: true,
        },
        {
          name: "filePath",
          type: "string",
        },
        {
          name: "diff",
          type: "GateDiffLine[]",
        },
        {
          name: "args",
          type: "GateArg[]",
        },
      ],
    },
    {
      name: "GateChangePayload",
      props: [
        {
          name: "args",
          type: "Record<string, string>",
        },
        {
          name: "diffText",
          type: "string",
        },
      ],
    },
    {
      name: "ApprovalGatesLabels",
      props: [
        {
          name: "queueCount",
          type: "(pending: number, total: number) => string",
          required: true,
        },
        {
          name: "nextUp",
          type: "string",
          required: true,
        },
        {
          name: "approve",
          type: "string",
          required: true,
        },
        {
          name: "reject",
          type: "string",
          required: true,
        },
        {
          name: "change",
          type: "string",
          required: true,
        },
        {
          name: "applyChange",
          type: "string",
          required: true,
        },
        {
          name: "cancelChange",
          type: "string",
          required: true,
        },
        {
          name: "editLabel",
          type: "string",
          required: true,
        },
        {
          name: "allDecided",
          type: "string",
          required: true,
        },
        {
          name: "risk",
          type: "Record<GateRisk, string>",
          required: true,
        },
        {
          name: "status",
          type: 'Record<Exclude<GateStatus, "pending">, string>',
          required: true,
        },
      ],
    },
  ],
  notes: [
    {
      title: "Application responsibilities",
      body: "Validate permissions on the server. Update the displayed state after your application acknowledges the action.",
    },
  ],
} satisfies ComponentDoc;
