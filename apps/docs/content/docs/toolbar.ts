import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: [
    "A row of related actions over content: text formatting, a document header, a canvas.",
    "A floating selection bubble with a few commands.",
  ],
  whenNotToUse: [
    "One or two actions: use Buttons.",
    "Choosing one value of several: use SegmentedControl.",
    "An application's top-level menus: use Menubar.",
  ],
  accessibility: [
    "The root has `role=\"toolbar\"`; give it an `aria-label`.",
    "It is one `Tab` stop; arrow keys move between items and loop, `Home` and `End` jump to the ends.",
    "Toggles expose `aria-pressed`; icon-only items need an `aria-label`.",
    "Inside a `ToolbarInput`, left and right arrows stay with the text.",
  ],
  usage: {
    imports: `import { Toolbar, ToolbarButton, ToolbarSeparator, ToolbarToggle } from "@/components/ui/toolbar"`,
    code: `<Toolbar variant="floating" aria-label="Format">
  <ToolbarToggle aria-label="Bold" pressed={bold} onPressedChange={setBold}>
    <BoldIcon />
  </ToolbarToggle>
  <ToolbarSeparator />
  <ToolbarButton aria-label="Link"><LinkIcon /></ToolbarButton>
</Toolbar>`,
  },
  composition: `Toolbar
├── ToolbarGroup
│   ├── ToolbarButton
│   └── ToolbarToggle
├── ToolbarSeparator
├── ToolbarLink
└── ToolbarInput`,
  examples: [
    {
      id: "document-bar",
      title: "Document Bar",
    },
    {
      id: "inset",
      title: "Inset",
    },
  ],
  notes: [
    {
      title: "Keyboard",
      body: "The toolbar is one tab stop. Arrow keys move between items (looping) and `Home` / `End` jump to the ends. Menu and popover triggers join the loop with `as={ToolbarButton}`.",
    },
    {
      title: "Radii",
      body: "`floating` is `rounded-xl` with `p-1`, so its 28px items take `rounded-inner` (10px). The plain variant falls back to `rounded-lg` items.",
    },
  ],
  api: [
    {
      name: "Toolbar",
      props: [
        {
          name: "variant",
          type: `"default" | "floating" | "inset"`,
          default: `"default"`,
          description: "`floating` is the popover surface for selection bubbles; `inset` sits in a well.",
        },
      ],
    },
    {
      name: "ToolbarButton",
      props: [
        {
          name: "size",
          type: `"icon" | "label"`,
          default: `"icon"`,
          description: "`icon` is a 28px square; `label` adds padding for text.",
        },
      ],
      dataAttributes: [
        {
          name: "data-pressed",
          description: "Set it yourself for a toggled look on a non-toggle (an active link).",
        },
      ],
    },
    {
      name: "ToolbarToggle",
      description: "A toggle inside the toolbar.",
      extends: "ToggleButton",
      extendsHref: "https://kobalte.dev/docs/core/components/toggle-button",
      props: [
        {
          name: "pressed",
          type: "boolean",
          description: "Controlled pressed state.",
        },
        {
          name: "defaultPressed",
          type: "boolean",
          description: "Uncontrolled initial state.",
        },
        {
          name: "onChange",
          type: "(pressed: boolean) => void",
          description: "Called when toggled.",
        },
        {
          name: "size",
          type: `"icon" | "label"`,
          default: `"icon"`,
          description: "As on ToolbarButton.",
        },
      ],
    },
    {
      name: "ToolbarSeparator",
      props: [],
    },
    {
      name: "ToolbarGroup",
      props: [],
    },
    {
      name: "ToolbarInput",
      props: [],
    },
    {
      name: "ToolbarLink",
      props: [],
    },
  ],
} satisfies ComponentDoc;
