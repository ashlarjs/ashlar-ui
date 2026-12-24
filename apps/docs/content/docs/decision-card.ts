import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: ["Compare named alternatives and send a decision."],
  usage: {
    imports: 'import { DecisionCard } from "@/components/ui/decision-card"',
    code: "<DecisionCard question={question} options={options} labels={labels} onSelect={onSelect} onCustomChange={onCustomChange} onApprove={onApprove} onDecline={onDecline} onSubmitCustom={onSubmitCustom} />",
  },
  examples: [],
  api: [
    {
      name: "DecisionCard",
      props: [
        {
          name: "question",
          type: "string",
          required: true,
        },
        {
          name: "context",
          type: "string",
        },
        {
          name: "kicker",
          type: "string",
        },
        {
          name: "options",
          type: "DecisionCardOption[]",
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
          type: "DecisionCardDecision | null",
        },
        {
          name: "disabled",
          type: "boolean",
        },
        {
          name: "labels",
          type: "DecisionCardLabels",
          required: true,
        },
        {
          name: "onSelect",
          type: "(optionId: string) => void",
          required: true,
        },
        {
          name: "onCustomChange",
          type: "(text: string) => void",
          required: true,
        },
        {
          name: "onApprove",
          type: "(optionId: string) => void",
          required: true,
        },
        {
          name: "onDecline",
          type: "() => void",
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
      name: "DecisionCardOption",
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
          name: "description",
          type: "string",
        },
        {
          name: "preview",
          type: "string",
        },
        {
          name: "previewLabel",
          type: "string",
        },
        {
          name: "recommended",
          type: "boolean",
        },
        {
          name: "risk",
          type: "DecisionCardRisk",
        },
      ],
    },
    {
      name: "DecisionCardLabels",
      props: [
        {
          name: "approve",
          type: "string",
          required: true,
        },
        {
          name: "decline",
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
          name: "customRowLabel",
          type: "string",
          required: true,
        },
        {
          name: "previewShow",
          type: "string",
          required: true,
        },
        {
          name: "previewHide",
          type: "string",
          required: true,
        },
        {
          name: "recommended",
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
          name: "approvedStatus",
          type: "string",
          required: true,
        },
        {
          name: "declinedStatus",
          type: "string",
          required: true,
        },
        {
          name: "customStatus",
          type: "string",
          required: true,
        },
        {
          name: "changeAction",
          type: "string",
          required: true,
        },
        {
          name: "optionsAriaLabel",
          type: "string",
          required: true,
        },
      ],
    },
  ],
} satisfies ComponentDoc;
