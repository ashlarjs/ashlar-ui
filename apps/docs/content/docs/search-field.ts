import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: [
    "Filtering a list, table or sidebar in place as the user types.",
    "A search box that submits to a results page on Enter.",
  ],
  whenNotToUse: [
    "Opening a command palette: use `SearchButton`, which is a button shaped like a field.",
    "Picking one value from a list: use `Combobox`.",
  ],
  accessibility: [
    "An `input type=\"search\"` with `role=\"searchbox\"`; label it with a `Field` or `aria-label`.",
    "`loading` sets `aria-busy` and swaps the clear button for a spinner.",
    "The clear button is skipped by Tab, since Escape does the same thing from the input.",
  ],
  keyboard: [
    { keys: "Esc", action: "Clears the text; with nothing to clear, lets the key through to close a surrounding popover." },
    { keys: "Enter", action: "Calls `onSubmit` with the current text." },
  ],
  usage: {
    imports: `import { SearchField } from "@/components/ui/search-field"`,
    code: `<SearchField aria-label="Search projects" value={query()} onChange={setQuery} />`,
  },
  examples: [
    { id: "sizes", title: "Sizes and shapes" },
    { id: "loading", title: "Loading", description: "Show a spinner while results are on their way." },
    { id: "filter", title: "Filtering a list", description: "The usual job: narrow a list as the user types, with a count and an empty state." },
  ],
  api: [
    {
      name: "SearchField",
      extends: "input",
      props: [
        { name: "value", type: "string", description: "Controlled text." },
        { name: "defaultValue", type: "string", description: "Text at the start, uncontrolled." },
        { name: "onChange", type: "(value: string) => void", description: "Every edit, including a clear." },
        { name: "onSubmit", type: "(value: string) => void", description: "Enter pressed." },
        { name: "loading", type: "boolean", description: "Spinner in place of the clear button; sets `aria-busy`." },
        { name: "size", type: `"xs" | "sm" | "default" | "lg"`, default: `"default"`, description: "Heights match `Input` and `Button`." },
        { name: "shape", type: `"default" | "pill"`, default: `"default"` },
        { name: "shortcut", type: "JSX.Element", description: "Key cap shown while empty, e.g. `/`." },
      ],
    },
  ],
} satisfies ComponentDoc;
