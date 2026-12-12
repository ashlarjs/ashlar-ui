import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: ["An onboarding checklist with a bar showing how much is done."],
  whenNotToUse: [
    "Progress of one task: use `Progress`.",
    "Past events: use `Timeline`.",
  ],
  accessibility: [
    'Steps are checkboxes; the bar is a `progressbar` with "2 of 4 done".',
  ],
  usage: {
    imports: `import { ProgressTracker } from "@/components/ui/progress-tracker"`,
    code: `<ProgressTracker steps={[{ id: "profile", label: "Fill in your profile", done: true }]} />`,
  },
  examples: [],
  api: [
    {
      name: "ProgressTracker",
      extends: "div",
      props: [
        {
          name: "title",
          type: "string",
          default: '"Getting started"',
        },
        {
          name: "steps",
          type: "ProgressStep[]",
          required: true,
        },
        {
          name: "autoPlay",
          type: "boolean",
          description:
            "Ticks the open steps one after another, then starts over. Stops as soon as someone interacts.",
        },
        {
          name: "interval",
          type: "number",
          default: "2200",
          description: "Pause between two automatic steps, in ms.",
        },
        {
          name: "onChange",
          type: "(steps: ProgressStep[]) => void",
        },
      ],
    },
  ],
} satisfies ComponentDoc;
