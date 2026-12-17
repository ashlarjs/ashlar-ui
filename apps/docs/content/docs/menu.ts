import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: [
    "Actions on one thing behind a ⋯ button: rename, duplicate, copy link, delete.",
    "A short choice that changes a view right away (sort order, density), shown as checked items.",
    "Account and workspace menus with a heading and submenus.",
  ],
  whenNotToUse: [
    "Picking a value for a form field: use a Select.",
    "Searching across many commands: use Command.",
    "A short form next to a button: use Popover.",
    "Actions that only make sense where the pointer is: use Context Menu, with a ⋯ Menu next to it.",
  ],
  accessibility: [
    `The popup has \`role="menu"\` and items are \`menuitem\`, \`menuitemcheckbox\` or \`menuitemradio\`.`,
    "↑ ↓ move, Home and End jump, typing jumps to the first match, → opens a submenu and ← closes it.",
    "Enter or Space picks the highlighted item; Esc closes and returns focus to the trigger.",
    "Selected states are shown with a neutral check or dot, not colour alone.",
  ],
  usage: {
    imports: `import { Menu, MenuContent, MenuItem, MenuSeparator, MenuTrigger } from "@/components/ui/menu"`,
    code: `<Menu align="end">
  <MenuTrigger as={Button} variant="ghost" size="icon" aria-label="More">
    <MoreHorizontalIcon />
  </MenuTrigger>
  <MenuContent>
    <MenuItem>Rename</MenuItem>
    <MenuItem>Duplicate</MenuItem>
    <MenuSeparator />
    <MenuItem variant="destructive">Delete</MenuItem>
  </MenuContent>
</Menu>`,
  },
  composition: `Menu
├── MenuTrigger
└── MenuContent
    ├── MenuGroup
    │   ├── MenuLabel
    │   └── MenuItem
    │       └── MenuShortcut
    ├── MenuCheckboxItem
    ├── MenuRadioGroup
    │   └── MenuRadioItem
    ├── MenuSeparator
    └── MenuSub
        ├── MenuSubTrigger
        └── MenuSubContent`,
  examples: [
    {
      id: "checkbox-items",
      title: "Checkbox Items",
    },
    {
      id: "radio-items",
      title: "Radio Items",
    },
    {
      id: "disabled-and-destructive",
      title: "Disabled and Destructive",
    },
    {
      id: "inset",
      title: "Inset",
    },
    {
      id: "open-on-hover",
      title: "Open on Hover",
      description: "Use for site navigation, where pointing at a heading should show its links.",
    },
  ],
  notes: [
    {
      title: "Motion",
      body: "The menu fades and scales from 98% out of its trigger and closes faster than it opens. With reduced motion it appears at once.",
    },
    {
      title: "Data-driven",
      body: "`MenuItems` takes an array of plain objects (label, icon, shortcut, danger, divider, checked, submenu…) and renders the right parts, for menus built from data.",
    },
  ],
  api: [
    {
      name: "Menu",
      description: "Root. Holds open state and placement.",
      extends: "DropdownMenu.Root",
      extendsHref: "https://kobalte.dev/docs/core/components/dropdown-menu",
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
          name: "side",
          type: `"top" | "bottom" | "left" | "right"`,
          default: `"bottom"`,
        },
        {
          name: "align",
          type: `"start" | "center" | "end"`,
          default: `"start"`,
        },
        {
          name: "sideOffset",
          type: "number",
          default: "6",
        },
        {
          name: "modal",
          type: "boolean",
          default: "true",
          description: "Block the page while open. Defaults to false with `openOnHover`.",
        },
        {
          name: "openOnHover",
          type: "boolean",
          default: "false",
          description: "Open while the pointer rests on the trigger and close shortly after it leaves trigger and popup. A press pins it open. Touch and keyboard still open it by press.",
        },
        {
          name: "openDelay",
          type: "number",
          default: "150",
          description: "With `openOnHover`: ms the pointer rests on the trigger before it opens.",
        },
        {
          name: "closeDelay",
          type: "number",
          default: "300",
          description: "With `openOnHover`: ms it stays after the pointer leaves.",
        },
      ],
    },
    {
      name: "MenuTrigger",
      description: "Re-export. Pass `as={Button}`.",
      extends: "DropdownMenu.Trigger",
      extendsHref: "https://kobalte.dev/docs/core/components/dropdown-menu",
      props: [],
    },
    {
      name: "MenuContent",
      description: "Portal and popup, at least 176px wide; scrolls when taller than the window.",
      extends: "DropdownMenu.Content",
      extendsHref: "https://kobalte.dev/docs/core/components/dropdown-menu",
      props: [],
    },
    {
      name: "MenuLinkItem",
      description: "An item that is a real link: modified clicks open a tab.",
      extends: "a",
      props: [
        {
          name: "href",
          type: "string",
        },
        {
          name: "inset",
          type: "boolean",
        },
      ],
    },
    {
      name: "MenuItem",
      extends: "DropdownMenu.Item",
      extendsHref: "https://kobalte.dev/docs/core/components/dropdown-menu",
      props: [
        {
          name: "variant",
          type: `"default" | "destructive"`,
          default: `"default"`,
        },
        {
          name: "inset",
          type: "boolean",
          description: "Indent to line up with items that start with an icon.",
        },
        {
          name: "onSelect",
          type: "() => void",
        },
        {
          name: "disabled",
          type: "boolean",
        },
        {
          name: "closeOnSelect",
          type: "boolean",
          default: "true",
        },
        {
          name: "textValue",
          type: "string",
          description: "Type-ahead text when the label is not plain text.",
        },
      ],
      dataAttributes: [
        {
          name: "data-highlighted",
          description: "Present on the item under the pointer or keyboard.",
        },
        {
          name: "data-disabled",
          description: "Present when disabled.",
        },
      ],
    },
    {
      name: "MenuCheckboxItem",
      extends: "DropdownMenu.CheckboxItem",
      extendsHref: "https://kobalte.dev/docs/core/components/dropdown-menu",
      props: [
        {
          name: "checked",
          type: "boolean",
        },
        {
          name: "defaultChecked",
          type: "boolean",
        },
        {
          name: "onChange",
          type: "(checked: boolean) => void",
        },
        {
          name: "closeOnSelect",
          type: "boolean",
          default: "false",
        },
      ],
    },
    {
      name: "MenuRadioGroup",
      extends: "DropdownMenu.RadioGroup",
      extendsHref: "https://kobalte.dev/docs/core/components/dropdown-menu",
      props: [
        {
          name: "value",
          type: "string",
        },
        {
          name: "defaultValue",
          type: "string",
        },
        {
          name: "onChange",
          type: "(value: string) => void",
        },
      ],
    },
    {
      name: "MenuRadioItem",
      extends: "DropdownMenu.RadioItem",
      extendsHref: "https://kobalte.dev/docs/core/components/dropdown-menu",
      props: [
        {
          name: "value",
          type: "string",
        },
      ],
    },
    {
      name: "MenuGroup",
      description: "Groups items; a label inside names the group.",
      extends: "DropdownMenu.Group",
      extendsHref: "https://kobalte.dev/docs/core/components/dropdown-menu",
      props: [],
    },
    {
      name: "MenuLabel",
      description: "Small heading. Inside a group it names the group; outside it is a plain heading.",
      props: [
        {
          name: "inset",
          type: "boolean",
        },
      ],
    },
    {
      name: "MenuSeparator",
      extends: "DropdownMenu.Separator",
      extendsHref: "https://kobalte.dev/docs/core/components/dropdown-menu",
      props: [],
    },
    {
      name: "MenuShortcut",
      description: "Right-aligned key hint. Only shown: wire the keys up yourself.",
      extends: "span",
      props: [],
    },
    {
      name: "MenuSub",
      description: "Root of a submenu.",
      extends: "DropdownMenu.Sub",
      extendsHref: "https://kobalte.dev/docs/core/components/dropdown-menu",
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
      ],
    },
    {
      name: "MenuSubTrigger",
      description: "Item with a chevron that opens the submenu on hover, → or Enter.",
      extends: "DropdownMenu.SubTrigger",
      extendsHref: "https://kobalte.dev/docs/core/components/dropdown-menu",
      props: [],
    },
    {
      name: "MenuSubContent",
      extends: "DropdownMenu.SubContent",
      extendsHref: "https://kobalte.dev/docs/core/components/dropdown-menu",
      props: [],
    },
    {
      name: "MenuItems",
      description: "Renders an array of `MenuItemData` (label, description, icon, shortcut, danger, divider, disabled, checked, keepOpen, submenu, onSelect): the quick way to fill a menu.",
      props: [
        {
          name: "items",
          type: "MenuItemData[]",
        },
      ],
    },
  ],
} satisfies ComponentDoc;
