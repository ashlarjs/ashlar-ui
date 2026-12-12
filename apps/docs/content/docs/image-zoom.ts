import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: ["Screenshots and diagrams too detailed to read at page size."],
  whenNotToUse: [
    "A gallery of many images: use `Carousel`.",
    "Decorative images: render a plain `img`.",
  ],
  accessibility: [
    "The thumbnail is a button named after the image; the viewer is a modal dialog that returns focus on close.",
    "In the viewer + and − zoom, 0 resets, arrows pan and Escape closes.",
    "Under reduced motion the viewer fades instead of growing from the thumbnail.",
  ],
  usage: {
    imports: `import { ImageZoom, ZoomPan, createZoomPan } from "@/components/ui/image-zoom"`,
    code: `<ImageZoom src="/diagram.png" alt="Request flow" />`,
  },
  examples: [{ id: "zoom-pan", title: "Pan and zoom in place" }],
  api: [
    {
      name: "ZoomPan",
      extends: "div",
      props: [
        {
          name: "zoom",
          type: "ZoomPanController",
          description: "The controller from `createZoomPan`.",
          required: true,
        },
        {
          name: "contentClass",
          type: "string",
          description:
            "Class for the transformed layer that holds the content.",
        },
      ],
    },
    {
      name: "ZoomToolbar",
      extends: "div",
      props: [
        {
          name: "zoom",
          type: "ZoomPanController",
          required: true,
        },
        {
          name: "onClose",
          type: "() => void",
          description: "Called by the close button; leave out to hide it.",
        },
        {
          name: "zoomInLabel",
          type: "string",
        },
        {
          name: "zoomOutLabel",
          type: "string",
        },
        {
          name: "closeLabel",
          type: "string",
        },
      ],
    },
    {
      name: "ImageZoom",
      extends: "img",
      props: [
        {
          name: "zoomSrc",
          type: "string",
          description:
            "A larger file to show when open. Defaults to the thumbnail's own source.",
        },
        {
          name: "caption",
          type: "JSX.Element",
          description: "Shown under the thumbnail and under the open image.",
        },
        {
          name: "maxZoom",
          type: "number",
          default: "4",
          description: "Largest zoom inside the viewer.",
        },
        {
          name: "rootClass",
          type: "string",
          description:
            "Class for the root (the trigger, or the figure when there is a caption).",
        },
        {
          name: "open",
          type: "boolean",
        },
        {
          name: "defaultOpen",
          type: "boolean",
        },
        {
          name: "onOpenChange",
          type: "(open: boolean) => void",
        },
        {
          name: "enlargeLabel",
          type: "string",
          description:
            'The trigger\'s accessible name. Default "Enlarge image" plus the alt text.',
        },
      ],
    },
  ],
} satisfies ComponentDoc;
