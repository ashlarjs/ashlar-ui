import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: [
    "Sections that slide in as they scroll into view on a marketing page.",
  ],
  whenNotToUse: ["App content readers need at once: it should not move."],
  accessibility: [
    "Content is in the DOM from the start; only the visual entrance waits.",
    "Under reduced motion it fades without moving or blurring.",
  ],
  usage: {
    imports: `import { ScrollReveal } from "@/components/ui/scroll-reveal"`,
    code: `<ScrollReveal from="bottom">…</ScrollReveal>`,
  },
  examples: [],
  api: [
    {
      name: "ScrollReveal",
      extends: "div",
      props: [
        {
          name: "from",
          type: '"bottom" | "top" | "left" | "right"',
          default: '"bottom"',
          description: "Direction the content slides in from.",
        },
        {
          name: "distance",
          type: "number",
          default: "24",
          description: "Slide distance in px.",
        },
        {
          name: "blur",
          type: "number",
          default: "8",
          description: "Starting blur in px.",
        },
        {
          name: "delay",
          type: "number",
          description: "Delay in seconds, handy for staggering siblings.",
        },
        {
          name: "once",
          type: "boolean",
          description:
            "Reveal once (default) or every time it enters view again.",
        },
        {
          name: "amount",
          type: "number",
          default: "0.3",
          description: "How much of the element must be visible, 0–1.",
        },
        {
          name: "root",
          type: "Element",
          description:
            "Scroll root. Defaults to the nearest contained SmoothScroll, then the viewport.",
        },
      ],
    },
  ],
} satisfies ComponentDoc;
