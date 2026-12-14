import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: [
    "A hero or launch panel that should feel bright and open, with one sweep of light rather than a busy field",
    "One place per screen: it is decoration, and two fields compete",
  ],
  whenNotToUse: [
    "Behind dense data or forms: keep working surfaces still",
    "Drifting colour clouds: use `Aurora`; beams of light: use `LightRays`",
  ],
  accessibility: [
    "The arc and the grain are `aria-hidden` and ignore the pointer",
    "Under `prefers-reduced-motion` the arc holds still",
    "The wash is mixed with the theme's background, so foreground text keeps its contrast; check it against the brightest part of the arc",
  ],
  usage: {
    imports: `import { Halo } from "@/components/ui/halo"`,
    code: `<Halo class="min-h-96 rounded-3xl">…</Halo>`,
  },
  examples: [
    {
      id: "colors",
      title: "Colours",
      description: "`color` sets the wash; the arc is that colour lifted towards white unless `glow` sets it.",
    },
  ],
  api: [
    {
      name: "Halo",
      extends: "div",
      props: [
        { name: "color", type: "string", default: "var(--chart-1)", description: "The wash colour, any CSS colour." },
        { name: "glow", type: "string", description: "The arc's colour. Defaults to the wash colour lifted towards white." },
        { name: "angle", type: "number", default: "-35", description: "Where the arc's brightest point sits, in degrees clockwise from the top of the ring." },
        { name: "speed", type: "number", default: "24", description: "Seconds for one sway of the arc; 0 holds it still." },
        { name: "intensity", type: "number", default: "0.8", description: "Strength of the arc, 0 to 1." },
        { name: "grain", type: "number", default: "0.14", description: "Opacity of the grain, 0 to 1; 0 turns it off." },
      ],
    },
  ],
  notes: [
    {
      title: "Cost",
      body: "Plain DOM and CSS, no canvas: two blurred layers and a noise tile. The sway pauses while off screen.",
    },
  ],
} satisfies ComponentDoc;
