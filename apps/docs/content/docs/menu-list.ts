import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: [
    "Slash menus, mention pickers and autocomplete, where focus must stay in an editor or input.",
    "A highlightable list inside your own popup.",
  ],
  whenNotToUse: [
    "A menu behind a button: use Menu.",
    "A searchable palette: use Command.",
  ],
  accessibility: [
    "The list is a `listbox` with `aria-activedescendant`, so focus can stay in the input that drives it.",
    "Forward key events through the handle: ↑ ↓ move, Home and End jump, Enter or Tab pick.",
    "A pointer press does not move focus out of the editor.",
  ],
  usage: {
    imports: `import { MenuList, MenuListItem, type MenuListHandle } from "@/components/ui/menu-list"`,
    code: `let list: MenuListHandle | undefined

<Input onKeyDown={(e) => list?.onKeyDown(e) && e.preventDefault()} />
<MenuList handle={(h) => (list = h)}>
  <MenuListItem value="text">Text</MenuListItem>
</MenuList>`,
  },
  composition: `MenuList
├── MenuListGroup
│   ├── MenuListLabel
│   └── MenuListItem
│       ├── MenuListItemText
│       └── MenuListShortcut
├── MenuListSeparator
└── MenuListEmpty`,
  examples: [
    {
      id: "plain",
      title: "Plain",
      description: `\`variant="plain"\` drops the popup surface, for use inside your own card.`,
    },
  ],
  api: [
    {
      name: "MenuList",
      extends: "div",
      props: [
        {
          name: "handle",
          type: "(handle: MenuListHandle) => void",
          description: "Receives `{ onKeyDown, move, select }`.",
        },
        {
          name: "variant",
          type: `"popup" | "plain"`,
          default: `"popup"`,
        },
        {
          name: "activeValue",
          type: "string",
        },
        {
          name: "defaultActiveValue",
          type: "string",
        },
        {
          name: "onActiveValueChange",
          type: "(value: string) => void",
        },
        {
          name: "loop",
          type: "boolean",
          default: "true",
        },
      ],
    },
    {
      name: "MenuListItem",
      extends: "div",
      props: [
        {
          name: "value",
          type: "string",
        },
        {
          name: "onSelect",
          type: "() => void",
        },
        {
          name: "disabled",
          type: "boolean",
        },
      ],
      dataAttributes: [
        {
          name: "data-highlighted",
          description: "Present on the highlighted item.",
        },
      ],
    },
    {
      name: "MenuListItemText",
      extends: "span",
      props: [
        {
          name: "title",
          type: "JSX.Element",
        },
        {
          name: "description",
          type: "JSX.Element",
        },
      ],
    },
    {
      name: "MenuListGroup",
      extends: "div",
      props: [],
    },
    {
      name: "MenuListLabel",
      extends: "div",
      props: [],
    },
    {
      name: "MenuListShortcut",
      extends: "span",
      props: [],
    },
    {
      name: "MenuListSeparator",
      extends: "div",
      props: [],
    },
    {
      name: "MenuListEmpty",
      extends: "div",
      props: [],
    },
  ],
} satisfies ComponentDoc;
