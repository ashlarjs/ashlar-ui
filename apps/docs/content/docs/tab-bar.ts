import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: [
    "Three to five top-level destinations in a phone layout.",
  ],
  whenNotToUse: [
    "Desktop navigation: use SidebarNav or a header.",
    "Switching panels inside a page: use Tabs.",
    "More than five destinations: use a menu or a sidebar.",
  ],
  accessibility: [
    "The bar is a `nav` landmark; give it an `aria-label` when there is more than one.",
    "The active item carries `aria-current=\"page\"`; its label is the accessible name.",
    "The sliding indicator is decoration; under reduced motion it moves without gliding.",
    "An attention dot announces \"New activity\" from the locale; counts above 99 read \"99+\".",
  ],
  usage: {
    imports: `import { TabBar, TabBarItem } from "@/components/ui/tab-bar"`,
    code: `<TabBar aria-label="App" className="fixed inset-x-0 bottom-0">
  <TabBarItem icon={<HomeIcon />} activeIcon={<HomeFilledIcon />} label="Home" active />
  <TabBarItem icon={<ChatIcon />} activeIcon={<ChatFilledIcon />} label="Chats" badge={3} />
  <TabBarItem icon={<SettingsIcon />} activeIcon={<SettingsFilledIcon />} label="Settings" />
</TabBar>`,
  },
  composition: `TabBar
└── TabBarItem`,
  examples: [
    {
      id: "indicator",
      title: "Sliding Indicator",
      description: "One pill glides from the old active icon to the new one.",
    },
    {
      id: "links",
      title: "Links",
    },
  ],
  notes: [
    {
      title: "Phones",
      body: "The bar adds the bottom safe-area inset as padding, so it can sit flush with the screen edge; add `viewport-fit=cover` to the viewport meta tag for the inset to apply. Labels show under each icon, so there are no tooltips.",
    },
    {
      title: "Active glyph",
      body: "The bar has no row fill, so the active item swaps to the filled glyph as well as the foreground colour. Every nav icon has a `<Name>FilledIcon` pair.",
    },
    {
      title: "Wider screens",
      body: "Swap to `SidebarRail` from `md` up, where a column of icons with tooltips fits better.",
    },
    {
      title: "Accessibility",
      body: "The active item gets `aria-current=\"page\"`. The keyboard focus ring draws around the icon pill, so it never clashes with rounded screen corners. Give the `TabBar` an `aria-label` when the page has more than one navigation region.",
    },
  ],
  api: [
    {
      name: "TabBar",
      extends: "nav",
      props: [
        {
          name: "indicator",
          type: "boolean",
          default: "false",
          description: "A pill behind the active icon that glides to the next active item. It follows `data-active`, so links and router state work too.",
        },
      ],
      dataAttributes: [{ name: "data-indicator", description: "While the sliding indicator is on." }],
    },
    {
      name: "TabBarItem",
      extends: "button",
      props: [
        {
          name: "icon",
          type: "JSX.Element",
          required: true,
          description: "Outline icon, drawn at 20px.",
        },
        {
          name: "activeIcon",
          type: "JSX.Element",
          description: "Filled glyph shown while active, such as `HomeFilledIcon` for `HomeIcon`.",
        },
        {
          name: "label",
          type: "JSX.Element",
          required: true,
          description: "Text under the icon; also the accessible name.",
        },
        {
          name: "active",
          type: "boolean",
          default: "false",
          description: "Current destination: foreground colour and `aria-current`.",
        },
        {
          name: "badge",
          type: "number | boolean",
          description: "A count (capped at 99+) or an attention dot (`true`).",
        },
        {
          name: "as",
          type: "ValidComponent",
          description: "Render as another element, such as a router link.",
        },
      ],
      dataAttributes: [
        {
          name: "data-active",
          description: "Present on the active item.",
        },
      ],
    },
  ],
} satisfies ComponentDoc;
