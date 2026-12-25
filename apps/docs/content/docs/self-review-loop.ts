import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: ["Explore revision scores and critiques against a passing threshold."],
  usage: {
    imports: 'import { SelfReviewLoop } from "@/components/ui/self-review-loop"',
    code: "<SelfReviewLoop title={title} rounds={rounds} target={target} />",
  },
  examples: [],
  api: [
    {
      name: "SelfReviewLoop",
      props: [
        {
          name: "title",
          type: "string",
          required: true,
        },
        {
          name: "rounds",
          type: "readonly { label: string; score: number; critique: string; revision: string }[]",
          required: true,
        },
        {
          name: "target",
          type: "number",
          required: true,
        },
        { name: "class", type: "string", description: "Classes for the root element." },
      ],
    },
  ],
} satisfies ComponentDoc;
