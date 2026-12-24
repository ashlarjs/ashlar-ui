import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: ["Turn individual corrections into reviewable guidance."],
  usage: {
    imports: 'import { FeedbackMemory } from "@/components/ui/feedback-memory"',
    code: "<FeedbackMemory rules={rules} feedback={feedback} />",
  },
  examples: [],
  api: [
    {
      name: "FeedbackMemory",
      props: [
        {
          name: "rules",
          type: "LearnedRule[]",
          required: true,
        },
        {
          name: "feedback",
          type: "FeedbackCorrection[]",
          required: true,
        },
        {
          name: "filter",
          type: "FeedbackFilter",
        },
        {
          name: "labels",
          type: "Partial<FeedbackMemoryLabels>",
        },
        {
          name: "class",
          type: "string",
        },
        {
          name: "onFilterChange",
          type: "(filter: FeedbackFilter) => void",
        },
        {
          name: "onKeepRule",
          type: "(ruleId: string) => void",
        },
        {
          name: "onForgetRule",
          type: "(ruleId: string) => void",
        },
      ],
    },
    {
      name: "FeedbackCorrection",
      props: [
        {
          name: "id",
          type: "string",
          required: true,
        },
        {
          name: "ruleId",
          type: "string",
          required: true,
        },
        {
          name: "quote",
          type: "string",
          required: true,
        },
        {
          name: "context",
          type: "string",
        },
        {
          name: "timestamp",
          type: "string",
          required: true,
        },
      ],
    },
    {
      name: "LearnedRule",
      props: [
        {
          name: "id",
          type: "string",
          required: true,
        },
        {
          name: "statement",
          type: "string",
          required: true,
        },
        {
          name: "scope",
          type: "string",
        },
        {
          name: "status",
          type: "RuleStatus",
          required: true,
        },
        {
          name: "createdAt",
          type: "string",
          required: true,
        },
        {
          name: "appliedCount",
          type: "number",
        },
      ],
    },
    {
      name: "FeedbackMemoryLabels",
      props: [
        {
          name: "title",
          type: "string",
          required: true,
        },
        {
          name: "subtitle",
          type: "string",
          required: true,
        },
        {
          name: "filterAll",
          type: "string",
          required: true,
        },
        {
          name: "filterPending",
          type: "string",
          required: true,
        },
        {
          name: "filterKept",
          type: "string",
          required: true,
        },
        {
          name: "correctionsMetric",
          type: "string",
          required: true,
        },
        {
          name: "pendingMetric",
          type: "string",
          required: true,
        },
        {
          name: "keptMetric",
          type: "string",
          required: true,
        },
        {
          name: "pendingHeading",
          type: "string",
          required: true,
        },
        {
          name: "keptHeading",
          type: "string",
          required: true,
        },
        {
          name: "fromCorrections",
          type: "string",
          required: true,
        },
        {
          name: "becameRule",
          type: "string",
          required: true,
        },
        {
          name: "keepAction",
          type: "string",
          required: true,
        },
        {
          name: "forgetAction",
          type: "string",
          required: true,
        },
        {
          name: "keptBadge",
          type: "string",
          required: true,
        },
        {
          name: "appliedSuffix",
          type: "string",
          required: true,
        },
        {
          name: "showSources",
          type: "string",
          required: true,
        },
        {
          name: "hideSources",
          type: "string",
          required: true,
        },
        {
          name: "emptyState",
          type: "string",
          required: true,
        },
      ],
    },
  ],
} satisfies ComponentDoc;
