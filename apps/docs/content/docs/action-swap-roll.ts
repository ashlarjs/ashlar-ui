import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: [
    "The same swaps as ActionSwapBlur, with the next label rolling up from below: a status that advances.",
  ],
  whenNotToUse: [
    "A loading/success flow: use StatefulButton.",
  ],
  accessibility: [
    "The new label is announced through a polite live region.",
  ],
  usage: {
    imports: "import { ActionSwapRollButton } from \"@/components/ui/action-swap-roll\"",
    code: `<ActionSwapRollButton items={[
  { value: "follow", label: "Follow" },
  { value: "following", label: "Following" },
]} />`,
  },
  examples: [
    {
      id: "text",
      title: "Text Only",
      description: "A rolling status label.",
    },
  ],
  api: [
    {
      name: "ActionSwapRollButton",
      extends: "ActionSwapBlurButton",
      props: [],
    },
    {
      name: "ActionSwapRollText",
      props: [
        {
          name: "value",
          type: "string",
        },
      ],
    },
    {
      name: "ActionSwapRollIcon",
      props: [
        {
          name: "value",
          type: "string",
        },
      ],
    },
  ],
} satisfies ComponentDoc;
