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
    "The canvas and the grain are `aria-hidden` and ignore the pointer",
    "Under `prefers-reduced-motion` it paints one still frame",
    "Before WebGL starts, and without it, a CSS gradient of the same colours shows, so text always has a background; check contrast against the brightest part of the arc",
  ],
  usage: {
    imports: `import { Halo } from "@/components/ui/halo"`,
    code: `<Halo class="min-h-96 rounded-3xl">…</Halo>`,
  },
  examples: [
    {
      id: "colors",
      title: "Colours",
      description: "`color` builds a five-step ramp from near black to near white; `colors` sets the ramp yourself.",
    },
  ],
  api: [
    {
      name: "Halo",
      extends: "div",
      props: [
        { name: "colors", type: "string[]", description: "Two to six CSS colours, darkest first. Theme variables and `color-mix()` work." },
        { name: "color", type: "string", default: "var(--chart-1)", description: "Builds the default ramp, from near black through this colour to near white." },
        { name: "distortion", type: "number", default: "0.72", description: "How far the field warps, 0 to 1." },
        { name: "swirl", type: "number", default: "0.34", description: "How hard the field twists into an arc, 0 to 1." },
        { name: "speed", type: "number", default: "0.6", description: "Clock multiplier; 0 holds a still frame." },
        { name: "grain", type: "number", default: "0.12", description: "Opacity of the grain overlay, 0 to 1; 0 turns it off." },
        { name: "paused", type: "boolean", description: "Stops the motion and holds the current frame." },
      ],
    },
  ],
  notes: [
    {
      title: "Cost",
      body: "One WebGL 1 full-screen triangle, capped at ~1.2 megapixels and 30fps, rendering only while on screen and the tab is visible. The grain is a CSS noise tile at full resolution.",
    },
  ],
} satisfies ComponentDoc;
