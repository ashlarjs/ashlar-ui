import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: ["Evaluate input against ordered rules and inspect the matching result."],
  usage: {
    imports: 'import { DecisionTable } from "@/components/ui/decision-table"',
    code: "<DecisionTable title={title} hitPolicy={hitPolicy} hitPolicyLabel={hitPolicyLabel} request={request} inputColumns={inputColumns} outputColumns={outputColumns} rules={rules} labels={labels} />",
  },
  examples: [],
  api: [
    {
      name: "DecisionTable",
      props: [
        {
          name: "title",
          type: "string",
          required: true,
        },
        {
          name: "hitPolicy",
          type: "DecisionTableHitPolicy",
          required: true,
        },
        {
          name: "hitPolicyLabel",
          type: "string",
          required: true,
        },
        {
          name: "request",
          type: "DecisionTableInputValue[]",
          required: true,
        },
        {
          name: "inputColumns",
          type: "DecisionTableColumn[]",
          required: true,
        },
        {
          name: "outputColumns",
          type: "DecisionTableColumn[]",
          required: true,
        },
        {
          name: "rules",
          type: "DecisionTableRule[]",
          required: true,
        },
        {
          name: "checkedCount",
          type: "number",
        },
        {
          name: "selectedRuleId",
          type: "string | null",
        },
        {
          name: "stepIntervalMs",
          type: "number",
        },
        {
          name: "labels",
          type: "DecisionTableLabels",
          required: true,
        },
        {
          name: "onCheckedCountChange",
          type: "(count: number) => void",
        },
        {
          name: "onSelectRule",
          type: "(ruleId: string) => void",
        },
        { name: "class", type: "string", description: "Classes for the root element." },
      ],
    },
    {
      name: "DecisionTableColumn",
      props: [
        {
          name: "key",
          type: "string",
          required: true,
        },
        {
          name: "label",
          type: "string",
          required: true,
        },
        {
          name: "unit",
          type: "string",
        },
      ],
    },
    {
      name: "DecisionTableInputValue",
      props: [
        {
          name: "key",
          type: "string",
          required: true,
        },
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
          name: "unit",
          type: "string",
        },
      ],
    },
    {
      name: "DecisionTableCell",
      props: [
        {
          name: "expression",
          type: "string",
          required: true,
        },
        {
          name: "matched",
          type: "boolean",
          required: true,
        },
      ],
    },
    {
      name: "DecisionTableRule",
      props: [
        {
          name: "id",
          type: "string",
          required: true,
        },
        {
          name: "conditions",
          type: "Record<string, DecisionTableCell>",
          required: true,
        },
        {
          name: "outputs",
          type: "Record<string, string>",
          required: true,
        },
        {
          name: "annotation",
          type: "string",
        },
      ],
    },
    {
      name: "DecisionTableLabels",
      props: [
        {
          name: "requestHeading",
          type: "string",
          required: true,
        },
        {
          name: "ruleColumn",
          type: "string",
          required: true,
        },
        {
          name: "inputsGroup",
          type: "string",
          required: true,
        },
        {
          name: "outputsGroup",
          type: "string",
          required: true,
        },
        {
          name: "statusColumn",
          type: "string",
          required: true,
        },
        {
          name: "stepAction",
          type: "string",
          required: true,
        },
        {
          name: "runAction",
          type: "string",
          required: true,
        },
        {
          name: "stopAction",
          type: "string",
          required: true,
        },
        {
          name: "resetAction",
          type: "string",
          required: true,
        },
        {
          name: "statusMatch",
          type: "string",
          required: true,
        },
        {
          name: "statusMiss",
          type: "string",
          required: true,
        },
        {
          name: "statusChecking",
          type: "string",
          required: true,
        },
        {
          name: "statusPending",
          type: "string",
          required: true,
        },
        {
          name: "statusSkipped",
          type: "string",
          required: true,
        },
        {
          name: "matchedOutputsHeading",
          type: "string",
          required: true,
        },
        {
          name: "noMatchMessage",
          type: "string",
          required: true,
        },
        {
          name: "checkedProgress",
          type: "string",
          required: true,
        },
      ],
    },
  ],
} satisfies ComponentDoc;
