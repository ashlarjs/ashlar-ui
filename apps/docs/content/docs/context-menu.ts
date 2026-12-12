import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: [
    "Actions on the thing under the pointer, where people expect a right-click: a file, a row, a message.",
    "A shortcut next to a visible way in: the same actions should also sit behind a ⋯ Menu.",
  ],
  whenNotToUse: [
    "The only way to reach an action: most people never right-click. Add a Menu next to it.",
    "A menu that opens from a button: use Menu.",
    "A preview of what a link points to: use Hover Card.",
  ],
  accessibility: [
    "Opens on right-click, on a long press, or with Shift+F10 on a focused element inside the area.",
    `The popup has \`role="menu"\`, with the same keyboard as Menu.`,
    "Esc closes it and returns focus to where it was.",
  ],
  usage: {
    imports: `import { ContextMenu, ContextMenuContent, ContextMenuItem, ContextMenuTrigger } from "@/components/ui/context-menu"`,
    code: `<ContextMenu>
  <ContextMenuTrigger class="h-32 rounded-2xl bg-muted/50">Right-click here</ContextMenuTrigger>
  <ContextMenuContent>
    <ContextMenuItem>Rename</ContextMenuItem>
    <ContextMenuItem variant="destructive">Delete</ContextMenuItem>
  </ContextMenuContent>
</ContextMenu>`,
  },
  composition: `ContextMenu
├── ContextMenuTrigger
└── ContextMenuContent
    ├── ContextMenuGroup
    │   ├── ContextMenuLabel
    │   └── ContextMenuItem
    ├── ContextMenuCheckboxItem
    ├── ContextMenuRadioGroup
    │   └── ContextMenuRadioItem
    ├── ContextMenuSeparator
    └── ContextMenuSub`,
  examples: [
    {
      id: "basic",
      title: "Basic",
    },
    {
      id: "checkboxes",
      title: "Checkboxes",
    },
    {
      id: "radio-group",
      title: "Radio Group",
    },
    {
      id: "inset",
      title: "Inset",
    },
  ],
  notes: [
    {
      title: "Shared parts",
      body: "Items, groups, labels, separators and submenus are the same parts as Menu, re-exported under `ContextMenu*` names.",
    },
  ],
  api: [
    {
      name: "ContextMenu",
      description: "Root.",
      extends: "ContextMenu.Root",
      extendsHref: "https://kobalte.dev/docs/core/components/context-menu",
      props: [
        {
          name: "onOpenChange",
          type: "(open: boolean) => void",
        },
        {
          name: "modal",
          type: "boolean",
          default: "true",
        },
      ],
    },
    {
      name: "ContextMenuTrigger",
      description: "The area the menu opens on.",
      extends: "ContextMenu.Trigger",
      extendsHref: "https://kobalte.dev/docs/core/components/context-menu",
      props: [
        {
          name: "disabled",
          type: "boolean",
          description: "Never opens; the browser's own menu shows.",
        },
      ],
    },
    {
      name: "ContextMenuContent",
      description: "Portal and popup at the pointer.",
      extends: "ContextMenu.Content",
      extendsHref: "https://kobalte.dev/docs/core/components/context-menu",
      props: [],
    },
    {
      name: "ContextMenuItem",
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
          description: "Indent to line up with checkbox and radio items.",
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
      name: "ContextMenuCheckboxItem",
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
      name: "ContextMenuRadioGroup",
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
      name: "ContextMenuRadioItem",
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
      name: "ContextMenuGroup",
      description: "Groups items; a label inside names the group.",
      extends: "DropdownMenu.Group",
      extendsHref: "https://kobalte.dev/docs/core/components/dropdown-menu",
      props: [],
    },
    {
      name: "ContextMenuLabel",
      description: "Small heading. Inside a group it names the group; outside it is a plain heading.",
      props: [
        {
          name: "inset",
          type: "boolean",
        },
      ],
    },
    {
      name: "ContextMenuSeparator",
      extends: "DropdownMenu.Separator",
      extendsHref: "https://kobalte.dev/docs/core/components/dropdown-menu",
      props: [],
    },
    {
      name: "ContextMenuShortcut",
      description: "Right-aligned key hint. Only shown: wire the keys up yourself.",
      extends: "span",
      props: [],
    },
    {
      name: "ContextMenuSub",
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
      name: "ContextMenuSubTrigger",
      description: "Item with a chevron that opens the submenu on hover, → or Enter.",
      extends: "DropdownMenu.SubTrigger",
      extendsHref: "https://kobalte.dev/docs/core/components/dropdown-menu",
      props: [],
    },
    {
      name: "ContextMenuSubContent",
      extends: "DropdownMenu.SubContent",
      extendsHref: "https://kobalte.dev/docs/core/components/dropdown-menu",
      props: [],
    },
    {
      name: "ContextMenuItems",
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
