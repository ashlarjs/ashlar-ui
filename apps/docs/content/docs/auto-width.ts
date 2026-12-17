import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: [
    "A label that changes in place, such as a status (\"Playing\" → \"Paused\") or a button (\"Copy\" → \"Copied\"), where the jump would shove its neighbours sideways.",
    "Pills and bars that fit their content and sit in a row or centred, so a change in length moves them smoothly.",
  ],
  whenNotToUse: [
    "Text that wraps: Auto Width keeps its content on one line. For blocks that grow downward, use Auto Height.",
    "Numbers that tick many times a second: let them change without animation, with `tabular-nums` to hold their width.",
  ],
  accessibility: [
    "It only animates size; live regions and labels belong to the content or the box (`aria-live` passes through).",
    "Overflow is clipped only while it moves.",
    "Under reduced motion the width changes at once.",
  ],
  usage: {
    imports: `import { AutoWidth } from "@/components/ui/auto-width"`,
    code: `<AutoWidth contentClass="px-3">
  {saving() ? "Saving…" : "All changes saved"}
</AutoWidth>`,
  },
  examples: [],
  notes: [
    {
      title: "Padding goes inside",
      body: "Put padding on `contentClass`, not on the outer box: the inner span is what gets measured, and the outer box takes exactly its width.",
    },
    {
      title: "Swap with a fade",
      body: "For a softer change, key the text so the new label fades in while the box eases: `<Show when={label()} keyed>{(t) => <span class=\"inline-block transition-opacity starting:opacity-0\">{t}</span>}</Show>`.",
    },
  ],
  api: [
    {
      name: "AutoWidth",
      description: "An inline box that eases to the width of its one-line content whenever that content resizes.",
      extends: "span",
      props: [
        { name: "contentClass", type: "string", description: "Classes for the measured inner span; padding goes here." },
        { name: "disabled", type: "boolean", default: "false", description: "Size to the content without animating." },
      ],
      dataAttributes: [{ name: "data-moving", description: "While the width is animating (overflow is clipped then)." }],
    },
  ],
} satisfies ComponentDoc;
