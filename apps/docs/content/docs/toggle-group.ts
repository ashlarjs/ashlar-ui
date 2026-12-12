import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: [
    "Independent on/off marks in a toolbar, such as bold, italic and underline (`multiple`).",
    "One choice among a few icon buttons where pressing the chosen one again may clear it, such as text alignment.",
    "A picker of large tiles that swaps what is shown below it (`variant=\"tile\"`).",
  ],
  whenNotToUse: [
    "One required choice with a sliding thumb: use SegmentedControl.",
    "A choice inside a form that is submitted: use Radio.",
    "A single on/off setting: use Switch, or `Toggle` for a toolbar button.",
  ],
  accessibility: [
    "Each item is a `button` with `aria-pressed`; arrow keys move between items, Tab leaves the group.",
    "Give icon-only items an `aria-label`, and the group an `aria-label` that names what it sets.",
  ],
  usage: {
    imports: `import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"`,
    code: `<ToggleGroup multiple defaultValue={["bold"]} aria-label="Text style">
  <ToggleGroupItem value="bold" aria-label="Bold"><BoldIcon /></ToggleGroupItem>
  <ToggleGroupItem value="italic" aria-label="Italic"><ItalicIcon /></ToggleGroupItem>
</ToggleGroup>`,
  },
  composition: `ToggleGroup
└── ToggleGroupItem
    └── ToggleGroupItemIcon (tile)`,
  examples: [
    { id: "tray", title: "Tray", description: "Items on a light track; the pressed ones are raised." },
    { id: "outline", title: "Outline" },
    { id: "tiles", title: "Tiles" },
  ],
  api: [
    {
      name: "ToggleGroup",
      extends: "ToggleGroup.Root",
      extendsHref: "https://kobalte.dev/docs/core/components/toggle-group",
      props: [
        { name: "multiple", type: "boolean", default: "false", description: "Any number of items can be on; the value is a list." },
        { name: "value / defaultValue", type: "string | null | string[]", description: "The pressed item, or items with `multiple`." },
        { name: "onChange", type: "(value) => void", description: "Called with the new value; `null` when the single item was turned off." },
        { name: "variant", type: `"default" | "outline" | "tray" | "tile"`, default: `"default"`, description: "`tray` draws a track and raises pressed items." },
        { name: "size", type: `"xs" | "sm" | "default" | "lg"`, default: `"default"` },
        { name: "orientation", type: `"horizontal" | "vertical"`, default: `"horizontal"` },
        { name: "disabled", type: "boolean", description: "Disables every item." },
      ],
    },
    { name: "ToggleGroupItem", extends: "button", props: [{ name: "value", type: "string", required: true }], dataAttributes: [{ name: "data-pressed", description: "Present while on." }] },
    { name: "ToggleGroupItemIcon", extends: "span", description: "The raised square that holds a tile's glyph.", props: [] },
    { name: "Toggle", extends: "ToggleButton.Root", description: "A single two-state button.", props: [{ name: "pressed / defaultPressed", type: "boolean" }, { name: "onChange", type: "(pressed: boolean) => void" }] },
  ],
} satisfies ComponentDoc;
