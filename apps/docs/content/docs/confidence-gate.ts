import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: ["Adjust the score that sends an item to human review."],
  usage: {
    imports: 'import { ConfidenceGate } from "@/components/ui/confidence-gate"',
    code: "<ConfidenceGate decisions={decisions} threshold={threshold} onThresholdChange={onThresholdChange} labels={labels} />",
  },
  examples: [],
  api: [
    {
      name: "ConfidenceGate",
      props: [
        { name: "decisions", type: "ConfidenceDecision[]", required: true },
        { name: "threshold", type: "number", required: true },
        { name: "onThresholdChange", type: "(threshold: number) => void", required: true },
        { name: "selectedId", type: "string | null" },
        { name: "onSelectDecision", type: "(id: string) => void" },
        { name: "labels", type: "ConfidenceGateLabels", required: true },
        { name: "class", type: "string" },
      ],
    },
    {
      name: "ConfidenceDecision",
      props: [
        { name: "id", type: "string", required: true },
        { name: "label", type: "string", required: true },
        { name: "score", type: "number", required: true },
        { name: "category", type: "string" },
        { name: "outcome", type: '"correct" | "error"' },
        { name: "detail", type: "string" },
      ],
    },
    {
      name: "ConfidenceGateLabels",
      props: [
        { name: "title", type: "string", required: true },
        { name: "thresholdLabel", type: "string", required: true },
        { name: "humanReview", type: "string", required: true },
        { name: "aiAuto", type: "string", required: true },
        { name: "scoreUnit", type: "string", required: true },
        { name: "errorRisk", type: "string", required: true },
        { name: "empty", type: "string", required: true },
        { name: "sliderAria", type: "string", required: true },
      ],
    },
  ],
} satisfies ComponentDoc;
