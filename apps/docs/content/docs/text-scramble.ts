import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: [
    "Short status words or codes that change, with a technical feel.",
  ],
  whenNotToUse: [
    "Long text: it is hard to read while it scrambles.",
    "Numbers: use `NumberTicker`.",
  ],
  accessibility: [
    "The final value is spoken; the scrambling glyphs are hidden from screen readers.",
    "Under reduced motion the value swaps at once.",
  ],
  usage: {
    imports: `import { TextScramble } from "@/components/ui/text-scramble"`,
    code: `<TextScramble value={status()} />`,
  },
  examples: [],
  api: [
    {
      name: "TextScramble",
      extends: "span",
      props: [
        {
          name: "value",
          type: "string",
          description:
            "The text to show. Changing it scrambles from the old value to the new one.",
          required: true,
        },
        {
          name: "duration",
          type: "number",
          description:
            "Total time in ms. Defaults scale with length (360–900ms).",
        },
        {
          name: "glyphs",
          type: "string",
          description: "Characters sampled while a position is unresolved.",
        },
        {
          name: "scrambleOnMount",
          type: "boolean",
          description: "Also scramble in on first render.",
        },
        {
          name: "onComplete",
          type: "() => void",
          description: "Called once the new value has fully resolved.",
        },
      ],
    },
  ],
} satisfies ComponentDoc;
