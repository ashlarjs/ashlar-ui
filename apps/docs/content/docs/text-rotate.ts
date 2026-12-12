import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: [
    "One changing word in a headline: who it's for, what it works with.",
  ],
  whenNotToUse: [
    "Information people need: a word that changes on a timer can be missed.",
    "A label that changes because of something that happened, such as Save to Saved: use [Text Cascade](/docs/text-cascade) driven by state.",
  ],
  accessibility: [
    "Screen readers hear every word once, not each change.",
    "It pauses while hovered or focused, off screen and while the tab is hidden. For long-running rotation, give people a pause control through `paused`.",
    "Under reduced motion it stays on the first word.",
  ],
  usage: {
    imports: `import { TextRotate } from "@/components/ui/text-rotate"`,
    code: `Built for <TextRotate words={["teams", "agencies", "founders"]} />`,
  },
  examples: [{ id: "pause", title: "Pause Control", description: "A button wired to paused, which suits rotation that keeps going." }],
  api: [
    {
      name: "TextRotate",
      description: "Rolls through words on a timer, letter by letter, gliding to each word's width.",
      props: [
        { name: "words", type: "string[]", required: true },
        { name: "interval", type: "number", default: "2400", description: "Milliseconds each word stays." },
        { name: "stagger", type: "number", default: "25", description: "Milliseconds between letters in the roll." },
        { name: "paused", type: "boolean", description: "Stop on the current word." },
        { name: "pauseOnHover", type: "boolean", default: "true" },
        { name: "srText", type: "string", description: "What screen readers hear; default the words joined." },
        { name: "onIndexChange", type: "(index: number) => void" },
      ],
    },
  ],
} satisfies ComponentDoc;
