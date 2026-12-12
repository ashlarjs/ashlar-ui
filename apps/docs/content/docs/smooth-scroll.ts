import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: [
    "Long reading pages or panels where eased wheel scrolling feels calmer.",
  ],
  whenNotToUse: [
    "App UI that should scroll exactly as the platform does: use `ScrollArea`.",
  ],
  accessibility: [
    "Touch and keys keep native scrolling; only the wheel is eased.",
    "Off under reduced motion.",
  ],
  usage: {
    imports: `import { SmoothScroll, useSmoothScroll } from "@/components/ui/smooth-scroll"`,
    code: `<SmoothScroll>…</SmoothScroll>`,
  },
  examples: [],
  api: [
    {
      name: "SmoothScroll",
      props: [
        {
          name: "root",
          type: "boolean",
          description:
            "`true` eases the whole page (window). `false` (default) renders its own scroll container: give it a height.",
        },
        {
          name: "lerp",
          type: "number",
          default: "0.1",
          description:
            "Smoothing per frame, 0–1. Lower is heavier. Ignored when `duration` is set.",
        },
        {
          name: "duration",
          type: "number",
          description:
            "Fixed ease duration in seconds for wheel and programmatic scrolls.",
        },
        {
          name: "orientation",
          type: "Orientation",
        },
        {
          name: "wheelMultiplier",
          type: "number",
        },
        {
          name: "touch",
          type: "boolean",
          description:
            "Ease touch scrolling too. Off by default: native momentum feels right on phones.",
        },
        {
          name: "contentClass",
          type: "string",
          description:
            "Class for the inner content element (contained mode only).",
        },
      ],
    },
  ],
} satisfies ComponentDoc;
