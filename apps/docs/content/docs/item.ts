import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: [
    "A row of content: media, a title and a description, actions or meta at the end.",
    "Files, members, notifications, connected accounts, any list that is not a menu or a table.",
  ],
  whenNotToUse: [
    "A setting with a control: use `SettingsRow`.",
    "Actions behind a button: use Menu.",
    "Columns to compare or sort: use Table.",
    "Long or selectable lists: render the items in `List`.",
  ],
  accessibility: [
    "`href` makes the whole row a link and `interactive` a button; keep other controls out of such a row.",
    "`ItemGroup` adds no role: give it `role=\"list\"` and the items `role=\"listitem\"` when the rows read as a list, or use `List`.",
    "Icons in `ItemMedia` are decorative; say what matters in the title.",
  ],
  usage: {
    imports: `import { Item, ItemActions, ItemContent, ItemDescription, ItemMedia, ItemTitle } from "@/components/ui/item"`,
    code: `<Item>
  <ItemMedia variant="icon"><FolderIcon /></ItemMedia>
  <ItemContent>
    <ItemTitle>Design reviews</ItemTitle>
    <ItemDescription>24 files</ItemDescription>
  </ItemContent>
  <ItemActions><Button size="sm">Open</Button></ItemActions>
</Item>`,
  },
  composition: `ItemGroup
├── Item
│   ├── ItemMedia
│   ├── ItemContent
│   │   ├── ItemTitle
│   │   └── ItemDescription
│   └── ItemActions
└── ItemSeparator`,
  examples: [
    {
      id: "variants",
      title: "Variants",
      description: "Plain by default. Muted sets a row apart; outline is for the one that needs attention.",
    },
    {
      id: "dense",
      title: "Dense",
      description: "`size=\"sm\"` for one-line rows; `interactive` makes each row a button.",
    },
  ],
  api: [
    {
      name: "Item",
      extends: "div",
      props: [
        { name: "variant", type: '"plain" | "muted" | "outline"', default: '"plain"' },
        { name: "size", type: '"default" | "sm"', default: '"default"', description: "`sm` for dense one-line rows." },
        { name: "href", type: "string", description: "Renders a link: the whole row navigates." },
        { name: "interactive", type: "boolean", description: "The whole row is one control, a `<button>` unless `as` or `href` says otherwise." },
        { name: "as", type: "ValidComponent", description: "Render as another element or component." },
        { name: "disabled", type: "boolean" },
      ],
    },
    {
      name: "ItemMedia",
      extends: "div",
      props: [
        { name: "variant", type: '"default" | "icon" | "image"', default: '"default"', description: "`icon` puts an icon in a tile; `image` crops an `<img>`; `default` takes an avatar as is." },
      ],
    },
    { name: "ItemContent", extends: "div", props: [] },
    { name: "ItemTitle", extends: "div", props: [] },
    { name: "ItemDescription", extends: "p", props: [], description: "Clamped to two lines." },
    { name: "ItemActions", extends: "div", props: [], description: "Controls or meta: a time, a count, a chevron." },
    { name: "ItemGroup", extends: "div", props: [] },
    { name: "ItemSeparator", extends: "div", props: [] },
  ],
} satisfies ComponentDoc;
