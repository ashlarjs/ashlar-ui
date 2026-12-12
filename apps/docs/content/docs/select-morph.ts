import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: [
    "A prominent single choice, like a sort order or a status, where the trigger growing into the list reads as one object.",
  ],
  whenNotToUse: [
    "Dense forms and toolbars: use Select, which opens faster and stays out of the way.",
    "Long or searchable lists: use Combobox.",
  ],
  accessibility: [
    "Built on the Select primitive: the trigger is a button with `aria-haspopup=listbox` and the rows are `option`s.",
    "The mirrored first row is `aria-hidden`, so the value is not read twice.",
    "Arrows, typeahead, Enter and Escape work as in Select. Under reduced motion the list only fades in.",
  ],
  usage: {
    imports: `import { MorphSelect, MorphSelectContent, MorphSelectTrigger, MorphSelectValue } from "@/components/ui/select-morph"`,
    code: `<MorphSelect options={sorts} defaultValue="Newest first">
  <MorphSelectTrigger><MorphSelectValue /></MorphSelectTrigger>
  <MorphSelectContent />
</MorphSelect>`,
  },
  composition: `MorphSelect (Select props)
├── MorphSelectTrigger
│   └── MorphSelectValue
└── MorphSelectContent (mirrored header, listbox)`,
  examples: [{ id: "placeholder", title: "Placeholder" }],
  api: [
    { name: "MorphSelect", extends: "Select", description: "Takes every Select prop; the popup sits over the trigger.", props: [] },
    { name: "MorphSelectTrigger", extends: "button", props: [] },
    { name: "MorphSelectContent", props: [{ name: "header", type: "JSX.Element", description: "What the mirrored first row shows. Defaults to the current value." }] },
  ],
} satisfies ComponentDoc;
