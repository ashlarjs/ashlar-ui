import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: [
    "A launch, landing or sign-in screen that should feel calm and nocturnal, with the content set low over the light",
    "One place per screen: it is decoration, and two fields compete",
  ],
  whenNotToUse: [
    "Behind dense data or forms: keep working surfaces still",
    "A bright, swirling field: use `Halo`; drifting clouds: use `Aurora`",
  ],
  accessibility: [
    "The canvas and the grain are `aria-hidden` and ignore the pointer",
    "Under `prefers-reduced-motion` it paints one still frame and the light does not follow the pointer",
    "Set text where the light is: the night end of every preset is near black, so check contrast for text placed high",
  ],
  usage: {
    imports: `import { Dusk } from "@/components/ui/dusk"`,
    code: `<Dusk preset="iris" class="min-h-[36rem]">…</Dusk>`,
  },
  examples: [
    {
      id: "presets",
      title: "Presets",
      description: "Ten palettes of `[night, light, accent, depth]`. Pass `colors` for your own.",
    },
  ],
  api: [
    {
      name: "Dusk",
      extends: "div",
      props: [
        { name: "preset", type: `"iris" | "orchid" | "lagoon" | "graphite" | "garnet" | "ember" | "sage" | "copper" | "rose" | "jade"`, default: `"iris"` },
        { name: "colors", type: "[string, string, string, string]", description: "Your own `[night, light, accent, depth]`; overrides `preset`. Theme variables work." },
        { name: "origin", type: "number", default: "0.12", description: "Where the light rises along the bottom edge, 0 (left) to 1 (right)." },
        { name: "reach", type: "number", default: "1", description: "How far the light climbs, as a share of the height." },
        { name: "interactive", type: "boolean", default: "true", description: "Let the light lean towards a mouse or pen." },
        { name: "speed", type: "number", default: "0.5", description: "Clock multiplier; 0 holds a still frame." },
        { name: "grain", type: "number", default: "0.1", description: "Opacity of the grain overlay, 0 to 1; 0 turns it off." },
        { name: "paused", type: "boolean", description: "Stops the motion and holds the current frame." },
      ],
    },
  ],
  notes: [
    {
      title: "Cost",
      body: "One WebGL 1 full-screen triangle, capped at ~1.2 megapixels and 30fps, rendering only while on screen and the tab is visible. Before WebGL starts, and without it, a CSS gradient of the same colours shows.",
    },
  ],
} satisfies ComponentDoc;
