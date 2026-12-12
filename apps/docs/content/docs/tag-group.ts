import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: [
    "Filter chips above a list or table.",
    "Labels on a record that people can remove.",
    "Picking a few options from a short, visible set.",
  ],
  whenNotToUse: [
    "Typing new values: use `TagInput`.",
    "Two to five mutually exclusive views: use `SegmentedControl`.",
    "A long list of options: use `Combobox` or `Select`.",
  ],
  accessibility: [
    "One tab stop for the whole group; the last focused tag keeps it.",
    "With `selectionMode` it is a `listbox` of `option`s with `aria-selected`; without, a plain `list`.",
    "Each remove button is named \"Remove <tag>\"; Backspace or Delete does the same from the keyboard and moves focus to a neighbour.",
  ],
  keyboard: [
    { keys: "← →", action: "Moves between tags; mirrored in right-to-left." },
    { keys: "Home", action: "Moves to the first tag." },
    { keys: "End", action: "Moves to the last tag." },
    { keys: "Space", action: "Toggles the focused tag, with `selectionMode`." },
    { keys: "Enter", action: "Toggles the focused tag, with `selectionMode`." },
    { keys: "Backspace", action: "Removes the focused tag, with `onRemove`." },
  ],
  usage: {
    imports: `import { TagGroup } from "@/components/ui/tag-group"`,
    code: `<TagGroup aria-label="Status" selectionMode="multiple" items={[{ id: "open", label: "Open" }, { id: "closed", label: "Closed" }]} />`,
  },
  examples: [
    { id: "removable", title: "Removable", description: "Pass `onRemove` and drop the tag from your list." },
    { id: "colors", title: "Colours and sizes" },
    { id: "single", title: "Single selection", description: "`selectionMode=\"single\"` picks one; clicking it again clears it." },
  ],
  api: [
    {
      name: "TagGroup",
      extends: "div",
      props: [
        { name: "items", type: "TagItem[]", required: true, description: "`{ id, label, color?, disabled?, textValue? }`." },
        { name: "selectionMode", type: `"none" | "single" | "multiple"`, default: `"none"` },
        { name: "selected", type: "string[]", description: "Controlled selected ids." },
        { name: "defaultSelected", type: "string[]", description: "Selected ids at the start, uncontrolled." },
        { name: "onSelectedChange", type: "(ids: string[]) => void" },
        { name: "onRemove", type: "(id: string) => void", description: "Makes tags removable." },
        { name: "size", type: `"sm" | "default" | "lg"`, default: `"default"`, description: "20 / 24 / 28px." },
        { name: "emptyText", type: "JSX.Element", description: "Shown when `items` is empty." },
        { name: "removeLabel", type: "(text: string) => string", description: "Name for each remove button. Default `Remove <text>`." },
      ],
      dataAttributes: [
        { name: "data-selected", description: "On a selected tag." },
        { name: "data-disabled", description: "On a disabled tag." },
      ],
    },
  ],
} satisfies ComponentDoc;
