import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: [
    "Suggesting one choice with its reason, and letting the reader pick another.",
  ],
  whenNotToUse: [
    "Plain choices with no recommendation: use a radio group or `Select`.",
  ],
  accessibility: [
    'The signal level is also given as text, such as "Strong signal".',
    "The reason expands with a disclosure button; alternatives are a radio menu.",
  ],
  usage: {
    imports: `import { SmartRecommendation } from "@/components/ui/smart-recommendation"`,
    code: `<SmartRecommendation options={[{ id: "incremental", label: "Incremental sync", reason: "…", signal: 3 }]} />`,
  },
  examples: [],
  api: [
    {
      name: "SmartRecommendation",
      extends: "element",
      props: [
        {
          name: "title",
          type: "string",
          default: '"Smart recommendation"',
        },
        {
          name: "options",
          type: "Recommendation[]",
          description:
            "The first entry is the recommendation; the rest are offered as alternatives.",
          required: true,
        },
        {
          name: "onAccept",
          type: "(option: Recommendation) => void",
        },
        {
          name: "onUndo",
          type: "(option: Recommendation) => void",
        },
        {
          name: "defaultOpen",
          type: "boolean",
          default: "true",
        },
      ],
    },
  ],
} satisfies ComponentDoc;
