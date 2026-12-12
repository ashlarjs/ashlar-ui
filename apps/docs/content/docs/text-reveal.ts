import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: ["A headline arriving once, on load or as it scrolls in."],
  whenNotToUse: [
    "Text that changes value: use `TextCascade` or `TextScramble`.",
  ],
  accessibility: [
    "The full text is in the DOM from the start, so screen readers read it once.",
    "Under reduced motion units fade in together.",
  ],
  usage: {
    imports: `import { TextReveal } from "@/components/ui/text-reveal"`,
    code: `<TextReveal text="Ship the work, not the setup." />`,
  },
  examples: [],
  api: [
    {
      name: "TextReveal",
      extends: "element",
      props: [
        {
          name: "text",
          type: "string | string[]",
          description: "The text. An array renders one line per entry.",
          required: true,
        },
        {
          name: "as",
          type: '"span" | "p" | "div" | "h1" | "h2" | "h3" | "h4" | "blockquote"',
        },
        {
          name: "split",
          type: '"word" | "char"',
          default: '"word"',
          description: "A word at a time or a letter at a time.",
        },
        {
          name: "trigger",
          type: '"mount" | "view"',
          default: '"mount"',
          description:
            '"mount" plays at once; "view" waits until the text scrolls into view.',
        },
        {
          name: "once",
          type: "boolean",
          default: "true",
          description:
            'With trigger="view": play only the first time; otherwise again each time it enters.',
        },
        {
          name: "stagger",
          type: "number",
          description:
            "Milliseconds between pieces. Default 60 for words, 25 for letters.",
        },
        {
          name: "delay",
          type: "number",
          description: "Milliseconds before the first piece.",
        },
        {
          name: "duration",
          type: "number",
          description:
            "Milliseconds each piece takes. Default the slow motion token (420).",
        },
        {
          name: "blur",
          type: "number",
          default: "8",
          description: "Starting blur in px.",
        },
        {
          name: "rise",
          type: "number",
          default: "0.35",
          description: "Starting offset below, in em.",
        },
      ],
    },
  ],
} satisfies ComponentDoc;
