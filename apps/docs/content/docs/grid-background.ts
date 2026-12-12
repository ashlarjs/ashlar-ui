import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: ["A quiet textured backdrop behind a hero or an empty panel."],
  whenNotToUse: [
    "Content that needs a frame: use `Card`.",
    "A generated picture: use `CoverArt`.",
  ],
  accessibility: [
    "Decorative and hidden from screen readers; under reduced motion it stops drifting and appears without the reveal.",
  ],
  usage: {
    imports: `import { GridBackground } from "@/components/ui/grid-background"`,
    code: `<GridBackground class="h-64">…</GridBackground>`,
  },
  examples: [],
  api: [
    {
      name: "GridBackground",
      extends: "div",
      props: [
        {
          name: "size",
          type: "number",
          default: "48",
          description: "Cell size in px.",
        },
        {
          name: "color",
          type: "string",
          description: "Line colour. Defaults to a faint foreground.",
        },
        {
          name: "speed",
          type: "number",
          default: "3",
          description: "Seconds per cell; 0 keeps the grid still.",
        },
        {
          name: "direction",
          type: '"up" | "down" | "left" | "right" | "diagonal"',
          description:
            'Drift direction; "diagonal" runs from top right to bottom left.',
        },
        {
          name: "reveal",
          type: "boolean",
          default: "true",
          description:
            "Uncover the grid with a growing circle when it first comes into view.",
        },
        {
          name: "fade",
          type: "number",
          default: "70",
          description:
            "Radius of the edge fade, in % of the distance to the corners.",
        },
      ],
    },
  ],
} satisfies ComponentDoc;
