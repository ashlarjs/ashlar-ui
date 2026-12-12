import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: [
    "Triggering an action: save, submit, export, open a dialog",
    "One `default` (primary) button per view for the main action; `secondary`, `outline` and `ghost` for the rest",
    'Icon-only actions in toolbars with `size="icon-sm"` and an `aria-label`',
  ],
  whenNotToUse: [
    "Going to another page: use a link (`<a>`) styled as needed",
    "Choosing one of a few values: use the Segmented Control",
    "Destructive actions without a confirmation step: pair `destructive` with a dialog",
  ],
  accessibility: [
    'A native `<button>` with `type="button"` by default, so it never submits a form by accident',
    "Focus shows a 2px ring in the `ring` token; hover and press change only the fill",
    "`disabled` removes it from the tab order; use `aria-disabled` instead if it must stay focusable to explain why",
    "Icon-only buttons need an `aria-label`; the icon itself is hidden from screen readers",
  ],
  usage: {
    imports: `import { Button } from "@/components/ui/button"`,
    code: `<Button>Save changes</Button>
<Button variant="secondary">Cancel</Button>`,
  },
  examples: [
    {
      id: "variants",
      title: "Variants",
      description:
        "One primary action per view; secondary and ghost for the rest.",
    },
    {
      id: "sizes",
      title: "Sizes",
      description: "A `ControlSizeContext` sizes a whole row.",
    },
    {
      id: "with-icon",
      title: "With icon",
      description: "Icon buttons need an `aria-label`.",
    },
  ],
  notes: [
    {
      title: "Density",
      body: "Native desktop density: 32px by default with a 13px label. Hover changes only the fill, and buttons do not shrink when pressed.",
    },
    {
      title: "Primary",
      body: "The default variant follows the accent. Under the neutral accent it is near-black in light mode and near-white in dark mode.",
    },
  ],
  api: [
    {
      name: "Button",
      extends: "button",
      props: [
        {
          name: "variant",
          type: `"default" | "secondary" | "outline" | "ghost" | "destructive" | "link" | "inverse" | "glass"`,
          default: `"default"`,
          description:
            "Visual weight. `inverse` and `glass` are for calls to action on pictures and tinted sections.",
        },
        {
          name: "size",
          type: `"xs" | "sm" | "default" | "lg" | "xl" | "icon" | "icon-xs" | "icon-sm" | "icon-lg"`,
          default: `"default"`,
          description:
            "Height 24 / 28 / 32 / 36 / 44px. Inherits the nearest `ControlSizeContext` unless set.",
        },
        {
          name: "type",
          type: `"button" | "submit" | "reset"`,
          default: `"button"`,
          description:
            "Defaults to `button`, so it never submits a form by accident.",
        },
      ],
      dataAttributes: [
        { name: "data-variant", description: "The resolved variant." },
        {
          name: "data-size",
          description: "The resolved size, including an inherited one.",
        },
      ],
    },
  ],
} satisfies ComponentDoc;
