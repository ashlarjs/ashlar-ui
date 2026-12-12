import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: [
    "Prices and codes in fixed slots that roll when a toggle changes them.",
  ],
  whenNotToUse: ["Numbers that count: use `AnimatedNumber`."],
  accessibility: [
    "The whole value is read once; glyph layers are hidden.",
    "Under reduced motion glyphs swap at once.",
  ],
  usage: {
    imports: `import { DigitSwap } from "@/components/ui/digit-swap"`,
    code: `<DigitSwap value="$19/mo" suffixLength={3} />`,
  },
  examples: [],
  api: [
    {
      name: "DigitSwap",
      extends: "span",
      props: [
        {
          name: "value",
          type: "string | number",
          description:
            'A number or a pre-formatted string ("$1,204", "•••• 4242"). Each character gets its own slot.',
          required: true,
        },
        {
          name: "direction",
          type: '"up" | "down" | "auto"',
          description:
            'Where new glyphs enter from: "up" rolls them up from below, "down" drops them from above, "auto" follows the value.',
        },
        {
          name: "duration",
          type: "number",
          description:
            "Milliseconds per glyph roll. Default the calm motion token (320).",
        },
        {
          name: "stagger",
          type: "number",
          default: "20",
          description: "Milliseconds between neighbouring glyphs.",
        },
        {
          name: "staggerFrom",
          type: '"start" | "end"',
          description:
            'Which end the stagger starts from. "end" ripples right to left, like an odometer.',
        },
        {
          name: "animationKey",
          type: "string | number",
          description:
            "Change to replay every glyph even when the characters are the same (e.g. on reveal).",
        },
        {
          name: "suffixLength",
          type: "number",
          description:
            'Number of trailing characters that get `suffixClass` (units, cents, "/mo").',
        },
        {
          name: "glyphClass",
          type: "string",
        },
        {
          name: "suffixClass",
          type: "string",
        },
      ],
    },
  ],
} satisfies ComponentDoc;
