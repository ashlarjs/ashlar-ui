import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: [
    "A marketing or docs site header with a few sections that open panels of links.",
    "Header section tabs that are links to pages.",
  ],
  whenNotToUse: [
    "App commands: use Menubar or a menu.",
    "Switching panels in place: use Tabs.",
  ],
  accessibility: [
    "Triggers are buttons with `aria-expanded`; arrow keys move between them and into the open panel.",
    "Panel links are real links; the current one carries `aria-current=\"page\"` via `active`.",
    "`Esc` closes the panel and returns focus to its trigger.",
    "Top-level links are plain links in the tab order, outside the triggers' arrow-key loop.",
  ],
  usage: {
    imports: `import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
} from "@/components/ui/navigation-menu"`,
    code: `<NavigationMenu>
  <NavigationMenuList>
    <NavigationMenuItem>
      <NavigationMenuTrigger>Product</NavigationMenuTrigger>
      <NavigationMenuContent>
        <NavigationMenuLink href="/analytics">
          <span>Analytics</span>
          <span>Dashboards for every team.</span>
        </NavigationMenuLink>
      </NavigationMenuContent>
    </NavigationMenuItem>
  </NavigationMenuList>
</NavigationMenu>`,
  },
  composition: `NavigationMenu
└── NavigationMenuList
    └── NavigationMenuItem
        ├── NavigationMenuTrigger
        └── NavigationMenuContent
            └── NavigationMenuLink`,
  examples: [
    {
      id: "links-only",
      title: "Links Only",
    },
    {
      id: "header-tabs",
      title: "Header Tabs",
    },
  ],
  notes: [
    {
      title: "Motion",
      body: "One popup is shared by every panel: it resizes and the panels slide in from the side the pointer came from. Under reduced motion it only fades.",
    },
    {
      title: "Links",
      body: "`NavigationMenuLink` is a plain link, so your router can intercept it. The first `span` is the title and the second the muted line; `active` marks the current page.",
    },
  ],
  api: [
    {
      name: "NavigationMenu",
      description: "Root plus the shared popup.",
      extends: "NavigationMenu.Root",
      extendsHref: "https://kobalte.dev/docs/core/components/navigation-menu",
      props: [
        { name: "skipDelayDuration", type: "number", default: "300", description: "Milliseconds to wait after the pointer leaves before dismissing the panel." },
      ],
    },
    {
      name: "NavigationMenuTrigger",
      description: "Adds the chevron.",
      extends: "NavigationMenu.Trigger",
      extendsHref: "https://kobalte.dev/docs/core/components/navigation-menu",
      props: [],
    },
    {
      name: "NavigationMenuContent",
      description: "A panel; size it with `className`.",
      extends: "NavigationMenu.Content",
      extendsHref: "https://kobalte.dev/docs/core/components/navigation-menu",
      props: [],
    },
    {
      name: "NavigationMenuLink",
      extends: "NavigationMenu.Link",
      extendsHref: "https://kobalte.dev/docs/core/components/navigation-menu",
      props: [
        {
          name: "active",
          type: "boolean",
          description: "Marks the current page with `aria-current=\"page\"`.",
        },
        {
          name: "variant",
          type: `"panel" | "trigger" | "tab"`,
          description: "`trigger` styles a top-level link like a trigger; `tab` is a full-height header section link with a 2px bar under the `active` one.",
          default: `"panel"`,
        },
      ],
    },
    {
      name: "NavigationMenuList",
      extends: "NavigationMenu.List",
      extendsHref: "https://kobalte.dev/docs/core/components/navigation-menu",
      props: [],
    },
    {
      name: "NavigationMenuItem",
      extends: "NavigationMenu.Item",
      extendsHref: "https://kobalte.dev/docs/core/components/navigation-menu",
      props: [],
    },
  ],
} satisfies ComponentDoc;
