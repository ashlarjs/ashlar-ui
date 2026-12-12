import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: [
    "A scrolling panel inside a page, such as a list in a card or a side panel.",
  ],
  whenNotToUse: [
    "The whole page: let the document scroll.",
    "Eased wheel scrolling: use `SmoothScroll`.",
  ],
  accessibility: [
    "Scrolling stays native: wheel, touch, keys and find-in-page all work.",
    "Give the area an `aria-label` when it holds a list; it is focusable so keys can scroll it.",
  ],
  usage: {
    imports: `import { ScrollArea } from "@/components/ui/scroll-area"`,
    code: `<ScrollArea maxHeight={240}>…</ScrollArea>`,
  },
  examples: [{ id: "horizontal", title: "Horizontal" }],
  api: [
    {
      name: "ScrollArea",
      extends: "div",
      props: [
        {
          name: "viewportClass",
          type: "string",
          description:
            "Classes for the element that scrolls. Put `max-h- ` here for an auto-height area.",
        },
        {
          name: "viewportRef",
          type: "(el: HTMLDivElement) => void",
          description:
            "Ref to the element that scrolls, for scroll listeners, virtualizers and `scrollTo`.",
        },
        {
          name: "onScroll",
          type: "(event: Event) => void",
          description: "Fires on the element that scrolls.",
        },
        {
          name: "orientation",
          type: '"vertical" | "horizontal" | "both"',
          description: "Which scrollbars to show. The other axis is clipped.",
        },
        {
          name: "type",
          type: '"hover" | "scroll" | "always"',
          description:
            "When the bars show: on hover or while scrolling (default), only while scrolling, or always while there is more.",
        },
        {
          name: "maxHeight",
          type: "number | string",
          description: "How tall it grows before it scrolls.",
        },
        {
          name: "scrollbarInset",
          type: "number",
          default: "4",
          description: "Gap (px) between each scrollbar and the frame edges.",
        },
        {
          name: "scrollbarMargin",
          type: "ScrollAreaScrollbarMargin",
          description:
            "Extra room on one side, such as a sticky header's height on `top`.",
        },
        {
          name: "fade",
          type: "boolean",
          description:
            "Fade content out at an edge while there is more to scroll there.",
        },
      ],
    },
  ],
} satisfies ComponentDoc;
