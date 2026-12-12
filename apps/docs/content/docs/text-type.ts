import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: [
    "A hero line or empty state that cycles through a few short phrases.",
    "An answer or summary that should read as being written, typed once.",
  ],
  whenNotToUse: [
    "Text people need to read quickly or act on: show it at once.",
    "Long paragraphs: typing them is slow to wait for.",
    "Words arriving one by one with a fade: use [Text Reveal](/docs/text-reveal), which also splits text into words or letters.",
  ],
  accessibility: [
    "Screen readers get the whole text at once (every line, joined); the typing is hidden from them.",
    "The box is sized by the longest line, so nothing around it shifts while it types.",
    "Under reduced motion the first line shows in full and the caret does not blink.",
  ],
  usage: {
    imports: `import { TextType } from "@/components/ui/text-type"`,
    code: `<TextType text={["track every deploy.", "catch every regression."]} />`,
  },
  examples: [{ id: "once", title: "Typed Once", description: "One line, no loop; onDone shows what comes next." }],
  api: [
    {
      name: "TextType",
      description: "Types its text behind a caret; with several lines, types, holds, erases and moves on.",
      props: [
        { name: "text", type: "string | string[]", required: true },
        { name: "speed", type: "number", default: "45", description: "Milliseconds per letter; punctuation takes a beat longer." },
        { name: "deleteSpeed", type: "number", default: "22" },
        { name: "hold", type: "number", default: "1800", description: "How long a finished line stays before it is erased." },
        { name: "loop", type: "boolean", default: "true with several lines" },
        { name: "delay", type: "number", default: "0" },
        { name: "trigger", type: '"mount" | "view"', default: '"mount"', description: "`view` waits until it scrolls into view." },
        { name: "caret", type: "boolean", default: "true", description: "Solid while typing, blinking at rest." },
        { name: "srText", type: "string", description: "What screen readers hear instead of the lines." },
        { name: "onDone", type: "() => void", description: "When the last line is typed, without loop." },
      ],
    },
  ],
} satisfies ComponentDoc;
