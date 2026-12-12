import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: [
    "The one card that is live, running or featured: an open session, a recording, the recommended plan",
  ],
  whenNotToUse: [
    "More than one per screen: the eye can only follow one",
    "Loading: use `Skeleton` or a loading indicator",
  ],
  accessibility: [
    "The beam is `aria-hidden`; say what it means in text too (\"Live\")",
    "Under `prefers-reduced-motion` the ring glows still instead of moving",
  ],
  usage: {
    imports: `import { BorderBeam } from "@/components/ui/border-beam"`,
    code: `<BorderBeam class="rounded-xl bg-card p-5 shadow-raised">…</BorderBeam>`,
  },
  examples: [],
  api: [
    {
      name: "BorderBeam",
      extends: "div",
      props: [
        { name: "duration", type: "number", default: "6", description: "Seconds per lap." },
        { name: "width", type: "number", default: "1", description: "Ring width in px." },
        { name: "color", type: "string", description: "Streak colour. Defaults to the primary colour." },
        { name: "length", type: "number", default: "80", description: "Streak length in degrees of the lap." },
        { name: "paused", type: "boolean", default: "false", description: "Hold the streak where it is." },
      ],
      dataAttributes: [{ name: "data-slot=\"border-beam-ring\"", description: "The ring that carries the beam." }],
    },
  ],
  notes: [
    {
      title: "How it moves",
      body: "One animated angle turns a conic gradient masked to a ring, so the streak moves faster along the long sides of a wide card. Browsers without registered custom properties show the still ring.",
    },
  ],
} satisfies ComponentDoc;
