import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: ["Counters and totals that change while the reader watches."],
  whenNotToUse: [
    "Numbers in a table: render them plainly.",
    "A count up from zero once: use `AnimatedNumber`.",
  ],
  accessibility: [
    "The formatted value is read once; the rolling digits are hidden from screen readers.",
    "Under reduced motion digits swap at once.",
  ],
  usage: {
    imports: `import { NumberTicker } from "@/components/ui/number-ticker"`,
    code: `<NumberTicker value={48240} format={{ style: "currency", currency: "USD" }} />`,
  },
  examples: [],
  api: [
    {
      name: "NumberTicker",
      extends: "span",
      props: [
        {
          name: "value",
          type: "number",
          required: true,
        },
        {
          name: "locale",
          type: "string",
          description:
            "Locale for Intl.NumberFormat (defaults to the runtime locale).",
        },
        {
          name: "format",
          type: "Intl.NumberFormatOptions",
          description:
            "Intl.NumberFormat options: currency, percent, compact, fraction digits…",
        },
        {
          name: "startOnView",
          type: "boolean",
          default: "true",
          description:
            "Wait until the number scrolls into view before rolling in from zero.",
        },
        {
          name: "delay",
          type: "number",
          description: "Milliseconds before the first count-in.",
        },
        {
          name: "duration",
          type: "number",
          description:
            "Milliseconds for one roll. Default the slow motion token (420).",
        },
        {
          name: "stagger",
          type: "number",
          default: "45",
          description:
            "Milliseconds between neighbouring digits, rippling from the right.",
        },
        {
          name: "digitClass",
          type: "string",
        },
      ],
    },
  ],
} satisfies ComponentDoc;
