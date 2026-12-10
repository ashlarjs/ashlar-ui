import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: [
    "Prices, P&L and counters that update live, so a change is noticed",
  ],
  whenNotToUse: [
    "Values that change on every keystroke: the flashes blur together",
    "To explain a change: use `ChangeSummary` or a `StatCard` delta",
  ],
  accessibility: [
    "Rise and fall are shown only by colour; put the direction in the text as well (a sign or an arrow)",
    "It does not announce changes; wrap a value that must be heard in an `aria-live` region",
    "A colour fade is not movement, so it plays under reduced motion too",
  ],
  usage: {
    imports: `import { ValueFlash } from "@/components/ui/value-flash"`,
    code: `<ValueFlash value={price()}>{price().toFixed(2)}</ValueFlash>`,
  },
  examples: [
    {
      id: "invert",
      title: "Up is bad",
      description: "`invert` for costs and drawdowns, where a rise flashes red.",
    },
  ],
  api: [
    {
      name: "ValueFlash",
      extends: "span",
      props: [
        { name: "value", type: "unknown", required: true, description: "The value to watch. Numbers flash by direction; anything else flashes in the primary colour." },
        { name: "invert", type: "boolean", default: "false", description: "Treat a rise as bad and a fall as good." },
        { name: "duration", type: "number", default: "900", description: "Fade length in ms." },
      ],
      dataAttributes: [{ name: "data-direction", description: "`up` or `down` after the last numeric change." }],
    },
  ],
} satisfies ComponentDoc;
