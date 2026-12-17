import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: [
    "A ⌘K palette to jump anywhere or run any action.",
    "A searchable picker inside a popover or panel.",
  ],
  whenNotToUse: [
    "A handful of actions: use Menu.",
    "Picking a value for a form field: use a Combobox.",
  ],
  accessibility: [
    "The input is a `combobox` that controls a `listbox`; the highlight is announced through `aria-activedescendant`.",
    "↑ ↓ (or Ctrl+N / Ctrl+P) move, Enter runs the highlighted item; focus stays in the input.",
    `\`CommandDialog\` has a visually hidden title, "Command palette" by default.`,
  ],
  keyboard: [
    { keys: "↓", action: "Moves to the next item; wraps with `loop`." },
    { keys: "↑", action: "Moves to the previous item." },
    { keys: "Home", action: "Moves to the first item." },
    { keys: "End", action: "Moves to the last item." },
    { keys: "Enter", action: "Runs the highlighted item." },
  ],
  usage: {
    imports: `import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command"`,
    code: `<Command>
  <CommandInput placeholder="Type a command…" />
  <CommandList>
    <CommandEmpty>No results.</CommandEmpty>
    <CommandGroup heading="Files">
      <CommandItem onSelect={newFile}>New file</CommandItem>
    </CommandGroup>
  </CommandList>
</Command>`,
  },
  composition: `Command
├── CommandInput
├── CommandList
│   ├── CommandEmpty
│   ├── CommandGroup
│   │   └── CommandItem
│   │       └── CommandShortcut
│   ├── CommandVirtualItems (rows from data)
│   │   └── CommandItem
│   └── CommandSeparator
└── CommandFooter`,
  examples: [
    {
      id: "dialog",
      title: "Dialog",
      description: "The same list in a centred dialog, opened with ⌘J here.",
    },
    {
      id: "palette",
      title: "Palette",
      description: "`size=\"palette\"` is the roomy ⌘K sheet: a large field the list scrolls up under, taller rows, a fixed height, and key hints in `CommandFooter`.",
    },
    { id: "own-search", title: "Your own search", description: "Set `shouldFilter={false}` and filter the items yourself, for example from a server." },
    { id: "on-select", title: "Acting on a choice", description: "`onSelect` runs on click and on Enter. Disabled items are skipped by the arrows." },
    {
      id: "long-list",
      title: "Long List",
      description: "`CommandVirtualItems` renders only the rows in view: 5,000 files filter and scroll as fast as five, and the arrow keys and Enter still reach every row.",
    },
  ],
  notes: [
    {
      title: "Filtering",
      body: "Items are ranked by prefix, substring, then letters in order; `keywords` add extra words. Pass `shouldFilter={false}` when results are already filtered, or your own `filter`.",
    },
  ],
  api: [
    {
      name: "Command",
      props: [
        {
          name: "search",
          type: "string",
        },
        {
          name: "onSearchChange",
          type: "(search: string) => void",
        },
        {
          name: "filter",
          type: "(value, search, keywords?) => number",
          description: "Return 0 to hide.",
        },
        {
          name: "shouldFilter",
          type: "boolean",
          default: "true",
        },
        {
          name: "loop",
          type: "boolean",
          default: "false",
        },
        {
          name: "size",
          type: `"default" | "palette"`,
          default: `"default"`,
          description: "`palette`: a large borderless field over the list, taller rows, fixed height.",
        },
      ],
    },
    {
      name: "CommandInput",
      extends: "input",
      props: [],
    },
    {
      name: "CommandList",
      description: "Scrolls past 20rem.",
      extends: "div",
      props: [],
    },
    {
      name: "CommandEmpty",
      description: "Shown only when nothing matches.",
      extends: "div",
      props: [],
    },
    {
      name: "CommandGroup",
      description: "Hidden while none of its items match.",
      extends: "div",
      props: [
        {
          name: "heading",
          type: "JSX.Element",
        },
      ],
    },
    {
      name: "CommandItem",
      extends: "div",
      props: [
        {
          name: "value",
          type: "string",
          description: "Identity and search text; defaults to the item's text without its shortcut.",
        },
        {
          name: "keywords",
          type: "string[]",
        },
        {
          name: "disabled",
          type: "boolean",
        },
        {
          name: "onSelect",
          type: "(value: string) => void",
        },
      ],
      dataAttributes: [
        {
          name: "data-selected",
          description: "Present on the highlighted item.",
        },
      ],
    },
    {
      name: "CommandVirtualItems",
      description: "Rows from data, rendered only while in view. Filters with the Command's `filter`; keyboard order includes rows that are not rendered.",
      props: [
        { name: "items", type: "T[]", required: true, description: "Every item." },
        { name: "value", type: "(item: T) => string", required: true, description: "The row's value; give its CommandItem the same `value`." },
        { name: "keywords", type: "(item: T) => string[]", description: "Extra words that match an item." },
        { name: "children", type: "(item: T) => JSX.Element", required: true, description: "Renders one row as a `CommandItem`." },
        { name: "estimateSize", type: "number", default: "32", description: "Row height before rows are measured." },
      ],
    },
    {
      name: "CommandShortcut",
      extends: "span",
      props: [],
    },
    {
      name: "CommandSeparator",
      description: "Hidden while searching.",
      extends: "div",
      props: [],
    },
    {
      name: "CommandFooter",
      description: "A row under the list for key hints or a status. Mark a hints-only footer `aria-hidden`.",
      extends: "div",
      props: [],
    },
    {
      name: "CommandDialog",
      description: "Command in a centred dialog.",
      extends: "Dialog.Root",
      extendsHref: "https://kobalte.dev/docs/core/components/dialog",
      props: [
        {
          name: "open",
          type: "boolean",
          description: "Controlled open state.",
        },
        {
          name: "defaultOpen",
          type: "boolean",
          default: "false",
          description: "Initial state when uncontrolled.",
        },
        {
          name: "onOpenChange",
          type: "(open: boolean) => void",
          description: "Called when it opens or closes.",
        },
        {
          name: "title",
          type: "string",
          default: `"Command palette"`,
        },
        {
          name: "size",
          type: `"default" | "palette"`,
          default: `"default"`,
          description: "`palette`: a wider sheet floating over the page, undimmed.",
        },
        {
          name: "commandProps",
          type: "CommandProps",
        },
      ],
    },
  ],
} satisfies ComponentDoc;
