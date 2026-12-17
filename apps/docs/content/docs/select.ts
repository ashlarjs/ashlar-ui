import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: [
    "Choosing one option from a short, known list (roughly 4–15 items).",
    "A compact setting in a toolbar or a form row where a radio group would take too much room.",
  ],
  whenNotToUse: [
    "Long lists people search by typing: use Combobox.",
    "Several values at once: use MultiSelect.",
    "Two to four options that should all stay visible: use Radio or SegmentedControl.",
    "Mobile-first forms that want the platform picker: use NativeSelect.",
  ],
  accessibility: [
    "The trigger is a button with `aria-haspopup=listbox`; the popup is a `listbox` with `option` rows.",
    "Space, Enter and the arrow keys open it; arrows move, Enter selects, Escape closes and returns focus.",
    "Typing a letter jumps to the next option starting with it, open or closed.",
    "Inside a Field the label names the trigger and the description and error describe it.",
  ],
  usage: {
    imports: `import { Select, SelectContent, SelectTrigger, SelectValue } from "@/components/ui/select"`,
    code: `<Select options={["Apple", "Pear"]} placeholder="Fruit">
  <SelectTrigger>
    <SelectValue />
  </SelectTrigger>
  <SelectContent />
</Select>`,
  },
  composition: `Select (options, itemComponent)
├── SelectTrigger
│   └── SelectValue
└── SelectContent
    └── SelectItem (rendered per option)`,
  examples: [
    { id: "sizes", title: "Sizes" },
    { id: "with-icons", title: "With Icons", description: "A custom `itemComponent` and value renderer." },
    { id: "controlled", title: "Controlled", description: "Use when other UI reacts to the choice." },
    { id: "disabled", title: "Disabled" },
    { id: "long-list", title: "Long List", description: "Past 100 options only the rows in view render, so 400 time zones open as fast as four." },
  ],
  api: [
    {
      name: "Select",
      extends: "Select.Root",
      extendsHref: "https://kobalte.dev/docs/core/components/select",
      props: [
        { name: "options", type: "Option[]", required: true, description: "The options. Strings work as they are; objects need `optionValue` and `optionTextValue`." },
        { name: "value / defaultValue", type: "Option", description: "The selected option, controlled or initial." },
        { name: "onChange", type: "(value: Option | null) => void", description: "Called when the selection changes." },
        { name: "placeholder", type: "JSX.Element", description: "Shown while nothing is selected." },
        { name: "itemComponent", type: "Component<{ item }>", description: "Renders one row; return a `SelectItem`. Defaults to the option's text." },
        { name: "size", type: `"xs" | "sm" | "default" | "lg"`, description: "Sizes the trigger and the rows together." },
        { name: "invalid", type: "boolean", description: "Destructive ring on the trigger. On already inside an invalid Field." },
        { name: "virtualized", type: "boolean", default: "options > 100", description: "Render only the rows in view. Off keeps every row in the DOM, e.g. for find-in-page." },
      ],
    },
    { name: "SelectTrigger", extends: "button", props: [{ name: "size", type: `"xs" | "sm" | "default" | "lg"`, description: "Overrides the inherited size." }], dataAttributes: [{ name: "data-expanded", description: "Present while open." }] },
    { name: "SelectValue", props: [{ name: "children", type: "(state) => JSX.Element", description: "Renders the selection from `state.selectedOption()`. Defaults to its text." }] },
    { name: "SelectContent", description: "The popup with the listbox, portalled and as wide as the trigger.", props: [] },
    { name: "SelectItem", props: [{ name: "item", type: "CollectionNode", required: true, description: "The `item` passed to `itemComponent`." }], dataAttributes: [{ name: "data-selected", description: "The selected row (neutral fill)." }, { name: "data-highlighted", description: "The row under the pointer or keyboard." }] },
  ],
} satisfies ComponentDoc;
