import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: ["Buttons that move to a section on the same page."],
  whenNotToUse: ["Links to other pages: use a link."],
  accessibility: [
    "A button; with `focusTarget` focus moves to the section so keyboard readers land there.",
    "Jumps without easing under reduced motion.",
  ],
  usage: {
    imports: `import { ScrollTo } from "@/components/ui/scroll-to"`,
    code: `<ScrollTo to="#pricing">Pricing</ScrollTo>`,
  },
  examples: [],
  api: [
    {
      name: "ScrollTo",
      props: [
        {
          name: "to",
          type: "ScrollTarget",
          description:
            "Where to go: a px offset, a CSS selector or an element.",
          required: true,
        },
        {
          name: "offset",
          type: "number",
          description:
            "Extra px from the target, e.g. -64 to clear a sticky header.",
        },
        {
          name: "duration",
          type: "number",
          description: "Ease duration in seconds (eased path only).",
        },
        {
          name: "focusTarget",
          type: "boolean",
          description:
            "Move keyboard focus to the target after scrolling (selector or element targets).",
        },
      ],
    },
  ],
} satisfies ComponentDoc;
