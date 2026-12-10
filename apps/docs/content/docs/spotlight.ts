import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: [
    "Pricing, feature or plan cards that should respond to the pointer",
    "A grid of choices where the hovered one should stand out a little",
  ],
  whenNotToUse: [
    "Rows of a table or list: use a hover fill",
    "To show selection: selected states stay neutral (`bg-fill-active`)",
  ],
  accessibility: [
    "The light is `aria-hidden` and ignores the pointer, so it never blocks clicks",
    "It only shows for a mouse or pen; keyboard focus still needs its own visible ring on the controls inside",
  ],
  usage: {
    imports: `import { Spotlight } from "@/components/ui/spotlight"`,
    code: `<Spotlight class="rounded-xl border border-border bg-card p-5">…</Spotlight>`,
  },
  examples: [],
  api: [
    {
      name: "Spotlight",
      extends: "div",
      props: [
        { name: "size", type: "number", default: "320", description: "Radius of the light in px." },
        { name: "color", type: "string", description: "Colour of the light on the surface. Defaults to a faint primary." },
        { name: "ring", type: "string | false", description: "Colour the border takes near the pointer; `false` leaves the border alone. Defaults to the primary colour." },
      ],
    },
  ],
  notes: [
    {
      title: "Border",
      body: "The ring lies over the element's own border and reads its width once on mount. Without a border it draws a 1px ring just inside the edge.",
    },
  ],
} satisfies ComponentDoc;
