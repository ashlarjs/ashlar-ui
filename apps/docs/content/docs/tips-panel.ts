import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: [
    "A few onboarding tips, each with one action that marks it done.",
  ],
  whenNotToUse: [
    "A required checklist: use `ProgressTracker`.",
    "A one-off announcement: use `Banner`.",
  ],
  accessibility: [
    "Marking a tip done announces its new label.",
    "The close button is labelled.",
  ],
  usage: {
    imports: `import { TipsPanel } from "@/components/ui/tips-panel"`,
    code: `<TipsPanel title="Get started" tips={[{ id: "search", title: "Search anything", action: "Try it" }]} />`,
  },
  examples: [],
  api: [
    {
      name: "TipsPanel",
      extends: "element",
      props: [
        {
          name: "title",
          type: "string",
          default: '"Tips"',
        },
        {
          name: "tips",
          type: "Tip[]",
          required: true,
        },
        {
          name: "onClose",
          type: "() => void",
          description: "Shows the Close button in the footer.",
        },
        {
          name: "closeLabel",
          type: "string",
          default: '"Close"',
        },
      ],
    },
  ],
} satisfies ComponentDoc;
