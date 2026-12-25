import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: ["Review an action, its risk and a timed decision before responding."],
  usage: {
    imports: 'import { ApprovalCard } from "@/components/ui/approval-card"',
    code: "<ApprovalCard id={id} agent={agent} action={action} risk={risk} status={status} preview={preview} labels={labels} onApprove={onApprove} onDeny={onDeny} />",
  },
  examples: [],
  api: [
    {
      name: "ApprovalCard",
      props: [
        {
          name: "id",
          type: "string",
          required: true,
        },
        {
          name: "agent",
          type: "string",
          required: true,
        },
        {
          name: "action",
          type: "string",
          required: true,
        },
        {
          name: "summary",
          type: "string",
        },
        {
          name: "risk",
          type: "ApprovalRisk",
          required: true,
        },
        {
          name: "status",
          type: "ApprovalStatus",
          required: true,
        },
        {
          name: "preview",
          type: "ApprovalPreviewField[]",
          required: true,
        },
        {
          name: "codePreview",
          type: "string",
        },
        {
          name: "timeoutSeconds",
          type: "number",
        },
        {
          name: "timeoutOutcome",
          type: '"approved" | "denied" | "timed-out"',
        },
        {
          name: "resolvedAt",
          type: "string",
        },
        {
          name: "approveKey",
          type: "string",
        },
        {
          name: "denyKey",
          type: "string",
        },
        {
          name: "globalShortcuts",
          type: "boolean",
        },
        {
          name: "labels",
          type: "ApprovalCardLabels",
          required: true,
        },
        {
          name: "onApprove",
          type: "(id: string) => void",
          required: true,
        },
        {
          name: "onDeny",
          type: "(id: string) => void",
          required: true,
        },
        {
          name: "onTimeout",
          type: "(id: string) => void",
        },
        {
          name: "onUndo",
          type: "(id: string) => void",
        },
        {
          name: "class",
          type: "string",
        },
      ],
    },
    {
      name: "ApprovalPreviewField",
      props: [
        {
          name: "label",
          type: "string",
          required: true,
        },
        {
          name: "value",
          type: "string",
          required: true,
        },
        {
          name: "mono",
          type: "boolean",
        },
      ],
    },
    {
      name: "ApprovalCardLabels",
      props: [
        {
          name: "approve",
          type: "string",
          required: true,
        },
        {
          name: "deny",
          type: "string",
          required: true,
        },
        {
          name: "approveShortcut",
          type: "string",
          required: true,
        },
        {
          name: "denyShortcut",
          type: "string",
          required: true,
        },
        {
          name: "risk",
          type: "Record<ApprovalRisk, string>",
          required: true,
        },
        {
          name: "status",
          type: 'Record<Exclude<ApprovalStatus, "pending">, string>',
          required: true,
        },
        {
          name: "paused",
          type: "string",
          required: true,
        },
        {
          name: "pause",
          type: "string",
          required: true,
        },
        {
          name: "resume",
          type: "string",
          required: true,
        },
        {
          name: "secondsSuffix",
          type: "string",
          required: true,
        },
        {
          name: "showCode",
          type: "string",
          required: true,
        },
        {
          name: "hideCode",
          type: "string",
          required: true,
        },
        {
          name: "undo",
          type: "string",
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
