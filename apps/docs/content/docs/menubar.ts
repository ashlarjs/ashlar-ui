import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: [
    "A desktop-style app with a title bar of File, Edit, View menus.",
  ],
  whenNotToUse: [
    "A website's main navigation: use NavigationMenu.",
    "One menu of actions: use a menu on a button.",
    "A row of direct actions: use Toolbar.",
  ],
  accessibility: [
    "The bar is a `menubar`; triggers move with left and right arrows, and open menus follow.",
    "Menus are `menu` with `menuitem`, `menuitemcheckbox` and `menuitemradio` items, navigable with arrow keys and type-ahead.",
    "`Esc` closes the open menu and returns focus to its trigger.",
  ],
  usage: {
    imports: `import {
  Menubar,
  MenubarContent,
  MenubarItem,
  MenubarMenu,
  MenubarShortcut,
  MenubarTrigger,
} from "@/components/ui/menubar"`,
    code: `<Menubar>
  <MenubarMenu>
    <MenubarTrigger>File</MenubarTrigger>
    <MenubarContent>
      <MenubarItem>
        New tab<MenubarShortcut>⌘T</MenubarShortcut>
      </MenubarItem>
    </MenubarContent>
  </MenubarMenu>
</Menubar>`,
  },
  composition: `Menubar
└── MenubarMenu
    ├── MenubarTrigger
    └── MenubarContent
        ├── MenubarItem / MenubarCheckboxItem / MenubarRadioGroup
        ├── MenubarSub → MenubarSubTrigger, MenubarSubContent
        └── MenubarSeparator`,
  examples: [
    {
      id: "radio-items",
      title: "Radio Items",
    },
    {
      id: "open-on-hover",
      title: "Open on Hover",
      description: "`openOnHover` opens a menu when the pointer rests on its trigger and closes the bar shortly after the pointer leaves. A click pins the menu open; touch and keyboard still open by press.",
    },
  ],
  notes: [
    {
      title: "Keyboard",
      body: "←/→ move between menus; once one is open, hovering or arrowing to another trigger switches menus. Items inside behave as in `Menu`.",
    },
  ],
  api: [
    {
      name: "Menubar",
      extends: "Menubar",
      extendsHref: "https://kobalte.dev/docs/core/components/menubar",
      props: [
        { name: "openOnHover", type: "boolean", default: "false", description: "Open a menu while the pointer rests on its trigger; close shortly after it leaves the trigger and menu. A press pins it open." },
        { name: "openDelay", type: "number", default: "150", description: "With `openOnHover`: ms the pointer rests on a trigger before its menu opens." },
        { name: "closeDelay", type: "number", default: "300", description: "With `openOnHover`: ms the menu stays after the pointer leaves." },
        { name: "value / onValueChange", type: "string | null", description: "The open menu's `value`, controlled. Give each `MenubarMenu` a `value` to use it." },
      ],
    },
    {
      name: "MenubarMenu",
      description: "Re-export of the menu root.",
      extends: "Menu.Root",
      extendsHref: "https://kobalte.dev/docs/core/components/menubar",
      props: [],
    },
    {
      name: "MenubarTrigger",
      extends: "Menu.Trigger",
      extendsHref: "https://kobalte.dev/docs/core/components/menubar",
      props: [],
      dataAttributes: [
        {
          name: "data-expanded",
          description: "Present while its menu is open.",
        },
      ],
    },
    {
      name: "MenubarContent",
      description: "`MenuContent`, aligned to the trigger's start.",
      extends: "MenuContent",
      extendsHref: "/docs/menu#api-reference",
      props: [],
    },
    {
      name: "MenubarItem, MenubarCheckboxItem, MenubarRadioItem…",
      description: "The `Menu` parts under menubar names.",
      extends: "Menu parts",
      extendsHref: "/docs/menu#api-reference",
      props: [],
    },
  ],
} satisfies ComponentDoc;
