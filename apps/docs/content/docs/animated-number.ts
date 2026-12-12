import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: [
    "A number that counts to its value on a spring, holding its width.",
  ],
  whenNotToUse: ["Odometer digits: use `NumberTicker`."],
  accessibility: [
    "The target value is read once; the tween is hidden from screen readers.",
    "Under reduced motion it jumps to the value.",
  ],
  usage: {
    imports: `import { AnimatedNumber } from "@/components/ui/animated-number"`,
    code: `<AnimatedNumber value={1842} />`,
  },
  examples: [],
  api: [
    {
      name: "AnimatedNumber",
      extends: "span",
      props: [
        {
          name: "value",
          type: "number",
          required: true,
        },
        {
          name: "from",
          type: "number",
          default: "0",
          description: "Where the count starts on first reveal.",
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
            "Wait until the number scrolls into view before counting.",
        },
        {
          name: "stiffness",
          type: "number",
          description:
            "Spring settings. The default 380/42/0.7 is slightly overdamped: it glides in without overshooting.",
        },
        {
          name: "damping",
          type: "number",
        },
        {
          name: "mass",
          type: "number",
        },
      ],
    },
  ],
} satisfies ComponentDoc;
