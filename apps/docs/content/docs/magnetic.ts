import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: ["One primary call to action on a marketing page."],
  whenNotToUse: ["Dense app UI: a moving target is harder to hit."],
  accessibility: [
    "Movement only, no change to focus or keys; it is off under reduced motion and for touch.",
  ],
  usage: {
    imports: `import { Magnetic } from "@/components/ui/magnetic"`,
    code: `<Magnetic><Button>Get started</Button></Magnetic>`,
  },
  examples: [],
  api: [
    {
      name: "Magnetic",
      extends: "span",
      props: [
        {
          name: "strength",
          type: "number",
          default: "0.3",
          description:
            "How far the content follows the cursor, as a fraction of the cursor's offset from centre.",
        },
        {
          name: "range",
          type: "number",
          default: "24",
          description: "Extra pull zone around the element, in px.",
        },
        {
          name: "disabled",
          type: "boolean",
          description: "Turns the effect off (the content sits still).",
        },
        {
          name: "spring",
          type: "{ stiffness?: number; damping?: number; mass?: number }",
          description:
            "Spring for the follow and the snap back. No overshoot by default.",
        },
      ],
    },
  ],
} satisfies ComponentDoc;
