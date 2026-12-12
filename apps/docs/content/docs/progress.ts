import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: [
    "Work with a known amount left, such as an upload; `value={null}` while it is unknown.",
  ],
  whenNotToUse: [
    "A quota: use `UsageMeter`.",
    "Steps of a checklist: use `ProgressTracker`.",
  ],
  accessibility: [
    "A `progressbar` with its value; the label names it.",
    "The indeterminate sweep becomes a static bar under reduced motion.",
  ],
  rtl: true,
  usage: {
    imports: `import { Progress, ProgressLabel, ProgressValue } from "@/components/ui/progress"`,
    code: `<Progress value={40}>
  <ProgressLabel>Uploading</ProgressLabel>
  <ProgressValue />
</Progress>`,
  },
  examples: [
    { id: "sizes", title: "Sizes" },
    { id: "tones", title: "Tones", description: "Tone follows meaning: warn near a limit, go red past it." },
    { id: "value-label", title: "Custom value label", description: "`getValueLabel` sets what screen readers hear; the visible value can say the same." },
    { id: "steps", title: "Upload list", description: "Several bars in a real list, each with its own state." },
  ],
  api: [
    {
      name: "Progress",
      extends: "div",
      props: [
        {
          name: "size",
          type: '"sm" | "default" | "lg"',
          default: '"default"',
        },
        {
          name: "tone",
          type: '"default" | "success" | "warning" | "destructive"',
        },
        {
          name: "value",
          type: "number | null",
          description: "The current value; `null` makes the bar indeterminate.",
        },
        {
          name: "min",
          type: "number",
        },
        {
          name: "max",
          type: "number",
        },
        {
          name: "getValueLabel",
          type: "(params: { value: number; min: number; max: number }) => string",
          description:
            "Text screen readers announce for the value. Default is the percentage.",
        },
      ],
    },
    {
      name: "ProgressLabel",
      props: [],
    },
    {
      name: "ProgressValue",
      props: [],
    },
  ],
} satisfies ComponentDoc;
