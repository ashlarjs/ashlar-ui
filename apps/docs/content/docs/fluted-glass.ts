import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: [
    "A hero, closing banner or showcase backdrop that should feel tactile and architectural in both light and dark themes",
    "One place per screen: the glass ribs carry visual rhythm, so keep competing motion away",
  ],
  whenNotToUse: [
    "Behind dense data tables or forms: keep working surfaces flat and still",
    "A nocturnal horizon glow: use `Dusk`; a wide swirling arc: use `Halo`",
  ],
  accessibility: [
    "The canvas and grain layer are `aria-hidden` and ignore pointer hit-testing",
    "Under `prefers-reduced-motion` it paints one still frame and pointer ripples stop",
    "Every built-in preset includes calibrated light and dark palettes so foreground text stays readable across themes",
  ],
  usage: {
    imports: `import { FlutedGlass } from "@/components/ui/fluted-glass"`,
    code: `<FlutedGlass preset="sky" class="min-h-[36rem]">…</FlutedGlass>`,
  },
  examples: [
    {
      id: "presets",
      title: "Presets",
      description: "Five theme-aware palettes that adapt to light and dark mode. Pass `colors` for a fixed four-colour ramp.",
    },
    {
      id: "waves",
      title: "Waves & angle",
      description: "Switch `shape` to `\"waves\"` and tilt `angle` for undulating frosted glass ribs.",
    },
  ],
  api: [
    {
      name: "FlutedGlass",
      extends: "div",
      props: [
        { name: "preset", type: `"sky" | "frost" | "amber" | "sage" | "violet"`, default: `"sky"`, description: "Built-in light/dark palette pair." },
        { name: "colors", type: "[string, string, string, string]", description: "Custom `[base, mist, accent, deep]` colours; overrides `preset`. Theme variables work." },
        { name: "shape", type: `"bars" | "waves"`, default: `"bars"`, description: "Straight architectural flutes or gently undulating frosted waves." },
        { name: "angle", type: "number", default: "0", description: "Rotation of the flutes in degrees." },
        { name: "flutes", type: "number", default: "16", description: "Number of glass ribs across the width." },
        { name: "refraction", type: "number", default: "1", description: "Strength of the cylindrical lens distortion across each flute." },
        { name: "aberration", type: "number", default: "0.25", description: "RGB chromatic split along the refractive edges." },
        { name: "highlight", type: "number", default: "0.24", description: "Specular ridge sheen along each flute, 0 to 1." },
        { name: "interactive", type: "boolean", default: "true", description: "Ripple the glass subtly around a mouse or pen." },
        { name: "speed", type: "number", default: "0.45", description: "Clock multiplier; 0 holds a still frame." },
        { name: "grain", type: "number", default: "0.12", description: "Opacity of the grain overlay, 0 to 1; 0 turns it off." },
        { name: "paused", type: "boolean", description: "Stops the motion and holds the current frame." },
      ],
    },
  ],
  notes: [
    {
      title: "Cost",
      body: "One WebGL 1 full-screen triangle via `shader-field`, capped at ~1.2 megapixels and 30fps, rendering only while on screen and the tab is visible. Before WebGL starts, and without it, a CSS gradient fallback shows.",
    },
  ],
} satisfies ComponentDoc;
