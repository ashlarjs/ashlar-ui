import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: [
    "Picking one value from a list too long to scan: countries, time zones, people.",
    "When people know what they want and would rather type a few letters than scroll.",
  ],
  whenNotToUse: [
    "A short, known list: use Select.",
    "Several values at once: use MultiSelect.",
    "Free text with no list behind it: use Input.",
    "Running commands rather than choosing a value: use a command menu.",
  ],
  accessibility: [
    "The input has `role=combobox` with `aria-expanded`, `aria-controls` and `aria-activedescendant`; the popup is a `listbox`.",
    "Typing filters and opens the list; ↑ and ↓ move, Enter picks, Escape closes and then clears the text.",
    "The clear and open buttons have labels (`clearLabel`, `triggerLabel`) and are reachable by pointer; the keyboard does the same from the input.",
    "In async mode (`loadOptions`), the list sets `aria-busy` while a new query is in flight, initial loading is a `status` region, and failures render an `alert` with a keyboard-focusable Retry button.",
    "Inside a Field the label names the input and the description and error describe it.",
  ],
  keyboard: [
    { keys: "↓", action: "Opens the list, or moves to the next option." },
    { keys: "↑", action: "Moves to the previous option." },
    { keys: "Enter", action: "Picks the highlighted option and closes the list." },
    { keys: "Esc", action: "Closes the list." },
    { keys: "Home", action: "Moves the caret to the start of the input." },
    { keys: "End", action: "Moves the caret to the end of the input." },
  ],
  usage: {
    imports: `import { Combobox, ComboboxContent, ComboboxInput } from "@/components/ui/combobox"`,
    code: `<Combobox options={["Apple", "Pear"]} placeholder="Fruit">
  <ComboboxInput />
  <ComboboxContent />
</Combobox>`,
  },
  composition: `Combobox (options, itemComponent)
├── ComboboxInput (search icon, input, clear, open)
└── ComboboxContent
    └── ComboboxItem (rendered per option)`,
  examples: [
    { id: "sizes", title: "Sizes" },
    { id: "starts-with", title: "Starts-with filter", description: "`defaultFilter` is `contains` unless you pass `startsWith`, `endsWith` or a function." },
    { id: "sections", title: "Sections", description: "Group options with `optionGroupChildren` and render each heading with `ComboboxLabel`." },
    { id: "controlled", title: "Controlled", description: "Hold the value with `value` and `onChange`, here mirrored in a sentence and reset from a button." },
    { id: "custom-items", title: "Custom rows", description: "`itemComponent` renders each row; keep `ComboboxItem` as the wrapper so selection and focus still work." },
    {
      id: "async-search",
      title: "Async Search",
      description:
        "Pass `loadOptions` to drive the list from Solid 2's async graph: superseded keystrokes abort via `signal`, previous results stay visible and interactive (`data-pending`) while a new query is in flight, and errors recover with Retry.",
    },
    { id: "long-list", title: "Long List", description: "Past 100 options only the rows in view render, so filtering 400 time zones stays instant." },
  ],
  notes: [
    {
      title: "Async search",
      body: "Pass `loadOptions(query, signal)` instead of `options` to fetch remotely. An async `createMemo` tracks the input text and any signals read before the first `await`, aborts superseded requests in `onCleanup`, keeps previous results dimmed (`data-pending`) via `isPending` while a new query runs, and routes initial mount and failures through `<Loading>` and `<Errored>` with a retry `action`.",
    },
  ],
  api: [
    {
      name: "Combobox",
      extends: "Combobox.Root",
      extendsHref: "https://kobalte.dev/docs/core/components/combobox",
      props: [
        { name: "options", type: "Option[]", description: "Synchronous options. Objects need `optionValue`, `optionTextValue` and `optionLabel`. Omit when using `loadOptions`." },
        { name: "loadOptions", type: "(query: string, signal: AbortSignal) => Promise<Option[]>", description: "Loads options through Solid 2's async graph. Tracks signals read before the first `await`; aborts superseded requests via `signal`." },
        { name: "value / defaultValue", type: "Option", description: "The chosen option, controlled or initial." },
        { name: "onChange", type: "(value: Option | null) => void", description: "Called when the choice changes." },
        { name: "defaultFilter", type: `"contains" | "startsWith" | "endsWith" | fn`, default: `"contains"`, description: "How typed text narrows the list. Defaults to pass-through when `loadOptions` is set." },
        { name: "itemComponent", type: "Component<{ item }>", description: "Renders one row; return a `ComboboxItem`." },
        { name: "size", type: `"xs" | "sm" | "default" | "lg"`, description: "Sizes the input and the rows together." },
        { name: "invalid", type: "boolean", description: "Destructive ring on the well. On already inside an invalid Field." },
        { name: "virtualized", type: "boolean", default: "options > 100", description: "Render only the rows in view. Off keeps every row in the DOM, e.g. for find-in-page." },
      ],
    },
    {
      name: "ComboboxInput",
      extends: "input",
      props: [
        { name: "showSearchIcon", type: "boolean", default: "true", description: "Leading magnifier (swaps to a spinner while an async query is in flight)." },
        { name: "showClear", type: "boolean", default: "true", description: "Clear button once something is chosen." },
        { name: "showTrigger", type: "boolean", default: "true", description: "Chevron that opens the full list." },
        { name: "clearLabel / triggerLabel", type: "string", description: "Accessible names of the two buttons." },
      ],
    },
    {
      name: "ComboboxContent",
      props: [
        { name: "emptyText", type: "JSX.Element", default: `"No results"`, description: "Shown when the filter leaves nothing." },
        { name: "loadingText", type: "JSX.Element", default: `"Loading…"`, description: "Shown while initial async options are loading." },
        { name: "errorText", type: "JSX.Element | ((error: unknown) => JSX.Element)", default: `"Couldn't load options."`, description: "Shown when `loadOptions` rejects." },
        { name: "retryText", type: "JSX.Element", default: `"Retry"`, description: "Label on the error retry button." },
      ],
    },
    { name: "ComboboxItem", props: [{ name: "item", type: "CollectionNode", required: true, description: "The `item` passed to `itemComponent`." }] },
  ],
} satisfies ComponentDoc;
