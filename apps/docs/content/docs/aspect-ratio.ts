import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: [
    "Media that must hold a shape before it loads, so the page does not jump.",
  ],
  whenNotToUse: [
    "Images with known dimensions in flowing text: set `width` and `height` on the `img`.",
  ],
  accessibility: [
    "Purely presentational; give the image its own `alt`.",
    "`animated` ratio changes become instant under reduced motion.",
  ],
  usage: {
    imports: `import { AspectRatio, AspectRatioImage } from "@/components/ui/aspect-ratio"`,
    code: `<AspectRatio ratio={16 / 9}>
  <AspectRatioImage src="/cover.jpg" alt="" />
</AspectRatio>`,
  },
  examples: [],
  api: [
    {
      name: "AspectRatio",
      extends: "div",
      props: [
        {
          name: "ratio",
          type: "number",
          description: "Width divided by height, e.g. 16 / 9.",
        },
        {
          name: "animated",
          type: "boolean",
          default: "true",
          description:
            "Animate ratio changes. Reduced motion always skips the movement.",
        },
        {
          name: "radius",
          type: "number",
          default: "20",
          description: "Corner radius in px.",
        },
        {
          name: "contentClass",
          type: "string",
          description:
            "Classes for the content layer (alignment, padding, overlays).",
        },
      ],
    },
    {
      name: "AspectRatioImage",
      extends: "img",
      props: [
        {
          name: "alt",
          type: "string",
          required: true,
        },
        {
          name: "width",
          type: "number",
          description:
            "Intrinsic width in px, so the browser reserves space before the image loads.",
        },
        {
          name: "height",
          type: "number",
          description: "Intrinsic height in px.",
        },
      ],
    },
  ],
} satisfies ComponentDoc;
