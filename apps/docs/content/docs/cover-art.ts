import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: [
    "Covers for posts, projects or playlists that have no picture; one seed, one cover.",
  ],
  whenNotToUse: [
    "A real image you have: pass `image` or use `img`.",
    "A background behind a section: use `GridBackground`.",
  ],
  accessibility: ["Decorative; pass `alt` when the cover stands for its item."],
  usage: {
    imports: `import { CoverArt } from "@/components/ui/cover-art"`,
    code: `<CoverArt seed={post.slug} />`,
  },
  examples: [],
  notes: [
    {
      title: "shortcut",
      body: "There is no shader renderer; the CSS mesh and ASCII renderers cover the same use. The ASCII canvas draws once on mount.",
    },
  ],
  api: [
    {
      name: "CoverArt",
      extends: "div",
      props: [
        {
          name: "image",
          type: "string",
          description:
            "An image URL drawn edge to edge. Wins over the renderer.",
        },
        {
          name: "palette",
          type: 'string[] | "random"',
          description:
            'The colours, or `"random"`. Defaults to seeded colours when `seed` is set, else the theme colours.',
        },
        {
          name: "seed",
          type: "string",
          description:
            "Keeps a seeded palette and layout stable across renders and pages.",
        },
        {
          name: "renderer",
          type: '"css" | "ascii"',
          default: "css",
          description:
            "`css` draws a still mesh gradient; `ascii` an animated character field on a canvas.",
        },
        {
          name: "label",
          type: "string",
          default: '"Cover art"',
          description: "The accessible name.",
        },
      ],
    },
  ],
} satisfies ComponentDoc;
