import type { ComponentDoc } from "@/lib/doc-types";

export default {
  usage: {
    imports: `import { Skeleton } from "@/components/ui/skeleton"`,
    code: `<Skeleton className="h-4 w-32" />`,
  },
  examples: [
    {
      id: "card",
      title: "Card",
    },
    {
      id: "sheen",
      title: "Sheen and SkeletonGroup",
      description:
        "Every sheen skeleton on the page sweeps in step; the group announces loading once.",
    },
  ],
  notes: [
    {
      title: "Accessibility",
      body: "Skeletons are `aria-hidden`. Mark the loading region with `aria-busy` and a label. The pulse stops under reduced motion.",
    },
  ],
  api: [
    {
      name: "Skeleton",
      description: "Size comes from `className`.",
      extends: "div",
      props: [
        {
          name: "shape",
          type: `"default" | "circle" | "card"`,
          description:
            "Corner shape; round suits avatars and `rounded-xl` suits media.",
          default: `"default"`,
        },
        {
          name: "animation",
          type: `"pulse" | "sheen" | "none"`,
          description:
            "Pulse fades the fill; sheen sweeps a band of light across it. Both stop under reduced motion.",
          default: `"pulse"`,
        },
        {
          name: "line",
          type: "boolean | string",
          description:
            "Wraps the bar in a row one text line tall (or the given `text-*` class), so it holds the height of the text it stands for.",
        },
      ],
    },
    {
      name: "SkeletonGroup",
      description:
        "A `status` region around skeletons that names what is loading and fades them in after a short delay.",
      extends: "div",
      props: [
        {
          name: "label",
          type: "string",
          description: "What screen readers hear while it loads.",
          default: `"Loading"`,
        },
      ],
    },
  ],
} satisfies ComponentDoc;
