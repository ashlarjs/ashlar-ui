import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: [
    "Rows rendered from data, usually `Item`s, from a handful to tens of thousands.",
    "Picking one or several rows in place: an owner, channels to join, files to share.",
    "A list of things to open, with the keyboard as well as the pointer.",
  ],
  whenNotToUse: [
    "A choice inside a form field: use Select or Combobox.",
    "A searchable palette: use Command.",
    "Columns to compare or sort: use Table.",
  ],
  accessibility: [
    "With `selectionMode` or `onAction` it is a `listbox`: one tab stop, the highlight announced through `aria-activedescendant`, `aria-selected` on each option.",
    "Without either it is a `list` and each row keeps its own controls in the tab order.",
    "Keep interactive controls out of a listbox's rows: the row is the control. Show selection with a check, or with `CheckboxIndicator`, the checkbox's look without the control.",
    "Virtualized, only the rows in view are in the page; the keyboard still reaches every row.",
  ],
  keyboard: [
    { keys: "↓ ↑", action: "Moves the highlight; wraps with `loop`." },
    { keys: "Page Down / Page Up", action: "Moves ten rows." },
    { keys: "Home / End", action: "Moves to the first or last row." },
    { keys: "Enter", action: "Selects the highlighted row and runs `onAction`." },
    { keys: "Space", action: "Selects the highlighted row (toggles it in a multiple list)." },
    { keys: "⌘A / Ctrl+A", action: "Selects every row in a multiple list, or clears them." },
  ],
  usage: {
    imports: `import { List } from "@/components/ui/list"`,
    code: `<List items={people} itemKey={(p) => p.id} selectionMode="single" aria-label="Owner">
  {(person, state) => <Item>…</Item>}
</List>`,
  },
  examples: [
    {
      id: "multiple",
      title: "Multiple selection",
      description: "Space toggles a row and ⌘A selects all; disabled rows are skipped.",
    },
    {
      id: "long-list",
      title: "Long list",
      description: "Ten thousand files in a scrolling panel. Past 100 rows only the ones in view render; Enter or a click opens one.",
    },
    {
      id: "plain",
      title: "Plain",
      description: "No selection and no action: a `list` whose rows keep their own buttons, with an empty state.",
    },
  ],
  api: [
    {
      name: "List",
      extends: "div",
      props: [
        { name: "items", type: "T[]", required: true },
        { name: "itemKey", type: "(item: T) => string", required: true, description: "A stable, unique key: what selection and `onAction` report." },
        { name: "children", type: "(item: T, state: ListItemState) => JSX.Element", required: true, description: "Renders a row. `state` has `active()`, `selected()` and `disabled()`." },
        { name: "selectionMode", type: '"none" | "single" | "multiple"', default: '"none"' },
        { name: "selected", type: "string[]", description: "Selected keys (controlled)." },
        { name: "defaultSelected", type: "string[]" },
        { name: "onSelectedChange", type: "(keys: string[]) => void" },
        { name: "onAction", type: "(key: string, item: T) => void", description: "Runs on Enter or a click on a row." },
        { name: "itemDisabled", type: "(item: T) => boolean", description: "Rows the keyboard skips and the pointer can't pick." },
        { name: "loop", type: "boolean", default: "false" },
        { name: "empty", type: "JSX.Element", description: "Shown when there are no items." },
        { name: "virtualized", type: "boolean", default: "items > 100", description: "Render only the rows in view of the List's own scroll (a height and `overflow-y-auto`), the nearest scrolling ancestor, or the page." },
        { name: "estimateSize", type: "number", default: "48", description: "Row height in px before measuring." },
      ],
    },
  ],
} satisfies ComponentDoc;
