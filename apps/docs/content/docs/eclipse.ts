import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: [
    "A launch hero, cover or sign-in canvas that calls for a high-contrast cosmic horizon, plasma ribbon or planetary corona with analog film grain",
    "One focal area per screen: two shader fields compete for attention and GPU budget",
  ],
  whenNotToUse: [
    "Behind dense forms, tables or reading prose: keep working surfaces still",
    "A soft rising horizon glow: use `Dusk`; swirling colour pools: use `Halo`; drifting clouds: use `Aurora`",
  ],
  accessibility: [
    "The canvas, grain and scrim layers are `aria-hidden` and ignore pointer events",
    "Under `prefers-reduced-motion` it paints one still frame and stops pointer following",
    "Measures the resolved backdrop luminance to set high-contrast `--foreground` and `--muted-foreground` tokens automatically, paired with a bottom readability `scrim`",
  ],
  usage: {
    imports: `import { Eclipse } from "@/components/ui/eclipse"`,
    code: `<Eclipse preset="solar" shape="horizon" class="min-h-[36rem]">…</Eclipse>`,
  },
  examples: [],
  api: [
    {
      name: "Eclipse",
      extends: "div",
      props: [
        { name: "preset", type: `"solar" | "lunar" | "nebula" | "flare"`, default: `"solar"`, description: "Built-in orbital palette." },
        { name: "colors", type: "[string, string, string, string]", description: "Custom `[void, core, flare, atmosphere]`; overrides `preset`. Theme variables work." },
        { name: "shape", type: `"horizon" | "ribbon" | "dome" | "dune" | "wash"`, default: `"horizon"`, description: "Visual pattern: sweeping C-curve horizon (`horizon`), diagonal S-curve plasma (`ribbon`), planetary sphere corona (`dome`), rippled lunar ridge (`dune`), or twilight gradient (`wash`)." },
        { name: "interactive", type: "boolean", default: "true", description: "Let the composition lean gently towards a mouse or pen." },
        { name: "speed", type: "number", default: "0.45", description: "Clock multiplier; 0 holds a still frame." },
        { name: "grain", type: "number", default: "0.18", description: "Opacity of the analog grain overlay, 0 to 1; 0 turns it off." },
        { name: "stars", type: "number", default: "0.5", description: "Intensity of subtle twinkling star dust in dark regions, 0 to 1." },
        { name: "scrim", type: "number", default: "0.62", description: "Strength of the adaptive readability scrim behind content, 0 to 1; 0 turns it off." },
        { name: "paused", type: "boolean", description: "Stops the motion and holds the current frame." },
      ],
    },
  ],
  notes: [
    {
      title: "Cost",
      body: "One WebGL 1 full-screen triangle via `shader-field`, capped at 30fps and rendering only while on screen and the tab is visible. A CSS gradient matching the chosen `shape` renders before WebGL starts or when WebGL is unavailable.",
    },
  ],
} satisfies ComponentDoc;
