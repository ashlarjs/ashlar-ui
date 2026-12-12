import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: ["Button and status labels that change, such as Save → Saved."],
  whenNotToUse: ["Headlines arriving once: use `TextReveal`."],
  accessibility: [
    "The new label is read as text; letter layers are hidden.",
    "Under reduced motion the label swaps at once.",
  ],
  usage: {
    imports: `import { TextCascade } from "@/components/ui/text-cascade"`,
    code: `<TextCascade text={saved() ? "Saved" : "Save"} />`,
  },
  examples: [],
  api: [
    {
      name: "TextCascade",
      extends: "span",
      props: [
        {
          name: "text",
          type: "string",
          description:
            "The current text. Changing it rolls the letters to the new value.",
          required: true,
        },
        {
          name: "stagger",
          type: "number",
          default: "25",
          description: "Milliseconds between neighbouring letters.",
        },
        {
          name: "animateWidth",
          type: "boolean",
          default: "true",
          description:
            "Glide the box between the old and new widths (otherwise it snaps).",
        },
      ],
    },
  ],
} satisfies ComponentDoc;
