import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: [
    "Choosing several values from a list: labels, reviewers, filters.",
    "When the picks should stay visible and easy to remove one by one.",
  ],
  whenNotToUse: [
    "One value: use Combobox or Select.",
    "Up to five fixed choices: checkboxes show them all at once.",
    "Free-form values with no list: use TagInput.",
  ],
  accessibility: [
    "The input is a `combobox`; the listbox is `aria-multiselectable` and picked rows carry `aria-selected`.",
    "Enter toggles the active row and the list stays open; Backspace in the empty input removes the last chip.",
    "Each chip's remove button is labelled \"Remove <name>\" (`removeLabel`).",
  ],
  usage: {
    imports: `import { MultiSelect, MultiSelectContent, MultiSelectTrigger } from "@/components/ui/multi-select"`,
    code: `<MultiSelect options={["Red", "Green", "Blue"]}>
  <MultiSelectTrigger placeholder="Colours" />
  <MultiSelectContent />
</MultiSelect>`,
  },
  composition: `MultiSelect (options)
├── MultiSelectTrigger (chips, input, open)
└── MultiSelectContent`,
  examples: [
    { id: "sizes", title: "Sizes" },
    { id: "controlled", title: "Controlled" },
  ],
  api: [
    {
      name: "MultiSelect",
      extends: "Combobox",
      props: [
        { name: "value / defaultValue", type: "Option[]", description: "The chosen options." },
        { name: "onChange", type: "(value: Option[]) => void", description: "Called on every pick and removal." },
        { name: "closeOnSelection", type: "boolean", default: "false", description: "Close the list after each pick." },
        { name: "size", type: `"sm" | "default" | "lg"`, description: "Sizes the well, chips and rows. `xs` maps to `sm`." },
        { name: "virtualized", type: "boolean", default: "options > 100", description: "Render only the rows in view. Off keeps every row in the DOM, e.g. for find-in-page." },
      ],
    },
    {
      name: "MultiSelectTrigger",
      extends: "input",
      props: [
        { name: "placeholder", type: "string", description: "Shown while nothing is chosen." },
        { name: "renderChip", type: "(option) => JSX.Element", description: "Chip content. Defaults to `label`, else `value`." },
        { name: "removeLabel", type: "(text: string) => string", description: "Accessible name of a chip's remove button." },
      ],
    },
  ],
} satisfies ComponentDoc;
