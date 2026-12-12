import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: ["A strip of logos or quotes that loops past."],
  whenNotToUse: [
    "Content readers must read: lay it out.",
    "Slides readers control: use `Carousel`.",
  ],
  accessibility: [
    "The copies are hidden from screen readers so items are read once.",
    "It pauses on hover and focus, and stops under reduced motion.",
  ],
  usage: {
    imports: `import { Marquee } from "@/components/ui/marquee"`,
    code: `<Marquee>…</Marquee>`,
  },
  examples: [],
  api: [
    {
      name: "Marquee",
      extends: "div",
      props: [
        {
          name: "direction",
          type: '"left" | "right" | "up" | "down"',
          default: '"left"',
          description: "Scroll direction.",
        },
        {
          name: "duration",
          type: "number",
          default: "30",
          description: "Seconds for one full loop of the content.",
        },
        {
          name: "gap",
          type: "string",
          default: "1rem",
          description: "Space between items (any CSS length).",
        },
        {
          name: "pauseOnHover",
          type: "boolean",
          default: "true",
          description:
            "Pause while hovered or while something inside has focus.",
        },
        {
          name: "fade",
          type: "boolean",
          default: "true",
          description: "Fade the leading and trailing edges.",
        },
        {
          name: "repeat",
          type: "number",
          default: "2",
          description:
            "Copies of the content in the track. Raise it when the items are narrower than the container.",
        },
      ],
    },
  ],
} satisfies ComponentDoc;
