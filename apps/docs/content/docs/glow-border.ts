import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: [
    "A chat composer while the agent works on a reply: the box lights up instead of a spinner taking space.",
    "A panel or card that is busy with a long job, where the light says \"working\" without moving the layout.",
  ],
  whenNotToUse: [
    "More than one at a time on a screen: the light is meant to be the one thing that moves.",
    "Progress you can measure: use `Progress`.",
    "Decoration on idle content.",
  ],
  accessibility: [
    "The light is decorative and hidden from screen readers. Pair it with a status the reader can hear, e.g. a `ThinkingLoader` or a disabled send button with a label.",
    "Under reduced motion the band holds still; `active` still fades it in and out.",
  ],
  usage: {
    imports: `import { GlowBorder } from "@/components/ui/glow-border"`,
    code: `<GlowBorder active={waiting()}>
  <Composer class="bg-transparent shadow-none" />
</GlowBorder>`,
  },
  examples: [
    { id: "card", title: "On a card", description: "Any rounded box: set `radius` to match its corners." },
  ],
  api: [
    {
      name: "GlowBorder",
      extends: "div",
      props: [
        { name: "active", type: "boolean", default: "true", description: "Show the light. It fades in and out." },
        { name: "colors", type: "[string, string, string, string]", description: "Four CSS colours across the box. Default the `--glow-1` to `--glow-4` tokens." },
        { name: "speed", type: "number", default: "4.5", description: "Seconds per lap." },
        { name: "arc", type: "number", default: "120", description: "How much of the rim the band covers, in degrees." },
        { name: "reverse", type: "boolean", description: "Travel anticlockwise." },
        { name: "radius", type: "number", description: "Corner radius in px. A full pill by default." },
        { name: "line", type: "number", default: "2.5", description: "Width of the crisp line in px." },
        { name: "bloom", type: "number", default: "16", description: "How far the glow bleeds inward, in px. 0 turns it off." },
        { name: "intensity", type: "number", default: "0.7", description: "Overall strength of the light, 0–1." },
        { name: "surface", type: "boolean", default: "true", description: "Paint a raised card surface behind the light." },
      ],
      dataAttributes: [{ name: "data-active", description: "Present while the light shows." }],
    },
  ],
} satisfies ComponentDoc;
