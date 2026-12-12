import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: [
    "A hero, sign-in or empty-state background that should feel warm without moving the content",
    "One place per screen: it is decoration, and two fields compete",
  ],
  whenNotToUse: [
    "Behind dense data or forms: keep working surfaces still",
    "Beams of light rather than clouds: use `LightRays`",
  ],
  accessibility: [
    "The colour field is `aria-hidden` and ignores the pointer",
    "Under `prefers-reduced-motion` it holds still",
    "Keep text contrast against the brightest cloud, not the surface colour",
  ],
  usage: {
    imports: `import { Aurora } from "@/components/ui/aurora"`,
    code: `<Aurora class="h-64 rounded-xl">…</Aurora>`,
  },
  examples: [],
  api: [
    {
      name: "Aurora",
      extends: "div",
      props: [
        { name: "colors", type: "string[]", description: "Up to four CSS colours. Defaults to the first four chart colours." },
        { name: "speed", type: "number", default: "18", description: "Seconds for one drift loop." },
        { name: "blur", type: "number", default: "48", description: "Blur radius in px." },
        { name: "intensity", type: "number", default: "0.6", description: "Opacity of the whole field, 0 to 1." },
      ],
    },
  ],
  notes: [
    {
      title: "Cost",
      body: "Plain DOM and CSS, no canvas. It pauses while off screen.",
    },
  ],
} satisfies ComponentDoc;
