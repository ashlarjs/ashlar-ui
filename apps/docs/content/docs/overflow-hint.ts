import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: [
    "Labels that may be cut off in lists, tabs and tables: thread titles, file paths.",
    "Showing the full text only when it is actually truncated.",
  ],
  whenNotToUse: [
    "Text that always fits: nothing to add.",
    "A hint about what a control does: use Tooltip.",
  ],
  accessibility: [
    "The full text is already in the DOM, so screen readers read it without the hint.",
    "The hint opens on hover and on keyboard focus, only while the text is cut off.",
    "The pointer can move into the hint to select and copy its text.",
  ],
  usage: {
    imports: `import { OverflowHintText } from "@/components/ui/overflow-hint"`,
    code: "<OverflowHintText>{thread.title}</OverflowHintText>",
  },
  composition: `OverflowHint
├── OverflowHintTrigger
└── OverflowHintContent`,
  examples: [
    {
      id: "lines",
      title: "Lines",
      description: "Clamp after two or three lines.",
    },
    {
      id: "parts",
      title: "Parts",
      description: "Use the parts to show other content in the hint.",
    },
  ],
  api: [
    {
      name: "OverflowHintText",
      description: "A truncating span with its hint.",
      props: [
        {
          name: "lines",
          type: "1 | 2 | 3",
          default: "1",
        },
        {
          name: "hint",
          type: "JSX.Element",
          description: "Popup content. Defaults to the children.",
        },
        {
          name: "side",
          type: `"top" | "bottom" | "left" | "right"`,
          default: `"bottom"`,
          description: "Where it opens; flips when the other side has more room.",
        },
        {
          name: "align",
          type: `"start" | "center" | "end"`,
          default: `"center"`,
          description: "Which edges of popup and trigger line up.",
        },
      ],
    },
    {
      name: "OverflowHint",
      description: "Root. Opens only while its trigger is cut off.",
      extends: "HoverCard.Root",
      extendsHref: "https://kobalte.dev/docs/core/components/hover-card",
      props: [
        {
          name: "delay",
          type: "number",
          default: "300",
        },
        {
          name: "closeDelay",
          type: "number",
          default: "150",
        },
        {
          name: "side",
          type: `"top" | "bottom" | "left" | "right"`,
          default: `"top"`,
        },
        {
          name: "onOpenChange",
          type: "(open: boolean) => void",
        },
      ],
    },
    {
      name: "OverflowHintTrigger",
      description: "The text that truncates; its own box is measured.",
      extends: "HoverCard.Trigger",
      extendsHref: "https://kobalte.dev/docs/core/components/hover-card",
      props: [
        {
          name: "lines",
          type: "1 | 2 | 3",
          default: "1",
        },
      ],
    },
    {
      name: "OverflowHintContent",
      description: "Wraps long text and scrolls past 12rem.",
      extends: "HoverCard.Content",
      extendsHref: "https://kobalte.dev/docs/core/components/hover-card",
      props: [],
    },
  ],
} satisfies ComponentDoc;
