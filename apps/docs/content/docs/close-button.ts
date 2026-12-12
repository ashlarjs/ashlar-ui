import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: [
    "Closing a dialog, sheet, panel, banner or notification from its corner.",
    "Removing a chip or a row where an × is the expected glyph.",
  ],
  whenNotToUse: [
    "The only way out of a destructive flow: give a labelled Cancel button as well.",
    "Clearing a search box: `SearchField` has its own clear button.",
  ],
  accessibility: [
    "A real `button` named \"Close\" from the locale; pass `label` when several close buttons share a page (\"Close filters\").",
    "The × is hidden from screen readers; only the name is read.",
  ],
  keyboard: [
    { keys: "Enter", action: "Activates the button." },
    { keys: "Space", action: "Activates the button." },
  ],
  usage: {
    imports: `import { CloseButton } from "@/components/ui/close-button"`,
    code: `<CloseButton onClick={() => setOpen(false)} />`,
  },
  examples: [
    { id: "sizes", title: "Sizes and shapes" },
    { id: "header", title: "In a panel header", description: "Line it up with the title; the button's padding keeps the × optically in the corner." },
  ],
  api: [
    {
      name: "CloseButton",
      extends: "button",
      props: [
        { name: "size", type: `"xs" | "sm" | "default" | "lg"`, default: `"default"`, description: "Box size: 20 / 24 / 28 / 32px." },
        { name: "shape", type: `"square" | "round"`, default: `"square"`, description: "Round suits floating panels and image overlays." },
        { name: "label", type: "string", default: `"Close"`, description: "Accessible name. Defaults to the locale's `close` label." },
      ],
    },
  ],
} satisfies ComponentDoc;
