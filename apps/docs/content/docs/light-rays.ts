import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: [
    "A hero, sign-in or empty-state background that should feel alive without moving the content",
    "One place per screen: it is decoration, and two fields compete",
  ],
  whenNotToUse: [
    "Behind dense data or forms: keep working surfaces still",
    "To signal progress: use a loading indicator",
  ],
  accessibility: [
    "The canvas is `aria-hidden` and ignores the pointer",
    "Under `prefers-reduced-motion` it paints one still frame",
    "Without WebGL it stays empty, so the content above it must have its own contrast",
  ],
  usage: {
    imports: `import { LightRays } from "@/components/ui/light-rays"`,
    code: `<div class="relative">\n  <LightRays class="absolute inset-0 size-full" />\n  …\n</div>`,
  },
  examples: [
    {
      id: "presets",
      title: "Presets",
      description:
        "`default`, `silver`, `aurora` and `minimal`, each over a solid `background`.",
    },
  ],
  api: [
    {
      name: "LightRays",
      extends: "canvas",
      props: [
        {
          name: "preset",
          type: `"default" | "silver" | "aurora" | "minimal"`,
          default: `"default"`,
        },
        {
          name: "config",
          type: "Partial<LightRaysConfig>",
          description:
            "Overrides on top of the preset: beam count, width, timing, three ramp colours, `background`, `ink` and more.",
        },
        {
          name: "paused",
          type: "boolean",
          default: "false",
          description: "Hold the current frame.",
        },
        {
          name: "class",
          type: "string",
          description:
            "Size and position it, usually `absolute inset-0 size-full`.",
        },
      ],
    },
  ],
  notes: [
    {
      title: "Cost",
      body: "It draws at most about one megapixel at 30fps, only while on screen and the tab is visible. If frames keep running slow it halves its resolution once, then holds a still frame.",
    },
  ],
} satisfies ComponentDoc;
