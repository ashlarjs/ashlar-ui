import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: [
    "The outer frame of an app: dashboards, consoles, mail, editors, anything with persistent navigation beside the work.",
    "Embedding a desktop-style window in a page (`variant=\"window\"`), for demos and app previews.",
  ],
  whenNotToUse: [
    "Documentation or content sites with a page tree: use SidebarNav.",
    "Phone-first apps with a handful of sections: use TabBar.",
  ],
  accessibility: [
    "The sidebar is an `aside` labelled \"Sidebar\" and the content is `main`; rows sit in `list`s with `aria-current=\"page\"` on the active one.",
    "The trigger reports `aria-expanded` and is named \"Collapse sidebar\", \"Expand sidebar\" or, on narrow page shells, \"Open navigation\".",
    "Collapsed rows keep an accessible name and show it in a tooltip on hover or focus; an offcanvas sidebar is `inert` while hidden.",
    "Rows with children are disclosure buttons (`aria-expanded`, `aria-controls`). ⌘/Ctrl+B toggles the shell last focused or clicked.",
    "Below `lg` a page shell's sidebar opens in a modal dialog that traps focus, closes with Escape and returns focus to the trigger.",
    "Width, disclosure and drawer motion drop to none or a fade under reduced motion.",
  ],
  usage: {
    imports: `import {
  AppShell,
  AppShellHeader,
  AppShellMain,
  AppShellSidebar,
  AppShellSidebarContent,
  AppShellSidebarGroup,
  AppShellSidebarGroupLabel,
  AppShellSidebarItem,
  AppShellSidebarMenu,
} from "@/components/ui/app-shell"`,
    code: `<AppShell layout="inset">
  <AppShellHeader>Workspace</AppShellHeader>
  <AppShellSidebar collapsible="icon">
    <AppShellSidebarContent>
      <AppShellSidebarGroup>
        <AppShellSidebarGroupLabel>Services</AppShellSidebarGroupLabel>
        <AppShellSidebarMenu>
          <AppShellSidebarItem icon={<ServerIcon />} label="web" meta=":5173" href="/web" active />
        </AppShellSidebarMenu>
      </AppShellSidebarGroup>
    </AppShellSidebarContent>
  </AppShellSidebar>
  <AppShellMain>…</AppShellMain>
</AppShell>`,
  },
  composition: `AppShell (layout: floating | inset | split, variant: page | window)
├── AppShellHeader (optional, spans the top)
│   └── AppShellWindowControls + AppShellTrigger
├── AppShellSidebar (rail={<AppShellRail>} optional)
│   ├── AppShellSidebarHeader → SearchButton / WorkspaceSwitcher
│   ├── AppShellSidebarContent → Group + GroupLabel + Menu + Item
│   └── AppShellSidebarFooter → UserMenu
└── AppShellMain
    └── AppShellMainHeader`,
  examples: [
    {
      id: "collapsed",
      title: "Icon rail",
      description: "Starts collapsed: rows become icons with tooltips and group labels become rules.",
    },
    {
      id: "inset",
      title: "Inset panel",
      description: "The sidebar sits on the shell band beside a raised content panel; the trigger lives in the main header.",
    },
    {
      id: "activity-rail",
      title: "Activity rail",
      description: "A fixed icon strip beside the collapsible sidebar; it stays when the sidebar collapses.",
    },
  ],
  notes: [
    {
      title: "Layouts",
      body: "`floating` raises the sidebar in its own card; `inset` frames `AppShellMain` in a panel on the shell band; `split` joins both panes edge to edge with a hairline.",
    },
    {
      title: "Page and window",
      body: "`variant=\"page\"` fills the viewport with a sticky header and sidebar and moves the sidebar into a drawer below `lg`; `variant=\"window\"` is a bounded frame with its own scroll areas.",
    },
    {
      title: "Composing",
      body: "Search, workspace switching and the account row are SearchButton, WorkspaceSwitcher and UserMenu placed in the sidebar. Hide them while collapsed with `group-data-[state=collapsed]/sidebar:hidden`.",
    },
  ],
  api: [
    {
      name: "AppShell",
      description: "Root grid and sidebar state.",
      extends: "div",
      props: [
        { name: "layout", type: `"floating" | "inset" | "split"`, default: `"floating"`, description: "How the sidebar and main surfaces are framed." },
        { name: "variant", type: `"page" | "window"`, default: `"page"`, description: "Fill the viewport, or a bounded window frame." },
        { name: "open", type: "boolean", description: "Controlled expanded state." },
        { name: "defaultOpen", type: "boolean", default: "true", description: "Initial expanded state." },
        { name: "onOpenChange", type: "(open: boolean) => void", description: "Called when the sidebar opens or collapses." },
        { name: "shortcut", type: "string | null", default: `"b"`, description: "⌘/Ctrl key that toggles the sidebar; `null` turns it off." },
      ],
      dataAttributes: [
        { name: "data-layout", description: "`floating`, `inset` or `split`." },
        { name: "data-variant", description: "`page` or `window`." },
        { name: "data-state", description: "`expanded` or `collapsed`." },
      ],
    },
    {
      name: "AppShellSidebar",
      description: "Collapses to an icon rail, goes offcanvas, or hosts a fixed `AppShellRail`. Read its state in children with `group-data-[state=collapsed]/sidebar:`.",
      extends: "aside",
      props: [
        { name: "side", type: `"left" | "right"`, default: `"left"`, description: "Which edge it sits on." },
        { name: "collapsible", type: `"icon" | "offcanvas" | "none"`, default: `"icon"`, description: "How it collapses." },
        { name: "rail", type: "JSX.Element", description: "An `<AppShellRail>` beside the sidebar body." },
        { name: "mobileTitle", type: "JSX.Element", description: "Drawer title below `lg`. Defaults to \"Navigation\"." },
        { name: "mobileDrawer", type: "boolean", default: "`variant === \"page\"`", description: "Move the sidebar into a drawer below `lg`." },
        { name: "panelClass", type: "string", description: "Classes for the inner panel." },
      ],
    },
    {
      name: "AppShellSidebarItem",
      description: "A row with icon, trailing meta or badge, status dot, hover actions and nested children.",
      extends: "button",
      props: [
        { name: "icon", type: "JSX.Element", description: "Leading glyph; the only thing shown while collapsed." },
        { name: "label", type: "string", required: true, description: "Row label; the tooltip and accessible name while collapsed." },
        { name: "href", type: "string", description: "Render the row as a link." },
        { name: "meta", type: "JSX.Element", description: "Muted trailing value (a port, a size, a count)." },
        { name: "badge", type: "number | string", description: "Trailing count." },
        { name: "statusDot", type: `"success" | "warning" | "destructive" | "info"`, description: "Status dot; moves to the icon corner while collapsed." },
        { name: "shortcut", type: "string", description: "Key shown in the collapsed tooltip." },
        { name: "active", type: "boolean", default: "false", description: "The current page." },
        { name: "actions", type: "JSX.Element", description: "Hover and focus actions beside the row." },
        { name: "defaultOpen / itemOpen / onItemOpenChange", type: "boolean / boolean / (open) => void", description: "Disclosure state when the row has children." },
      ],
    },
    {
      name: "AppShellRail / AppShellRailItem",
      description: "A narrow icon strip. Items take `label`, `icon`, `shortcut`, `active`, `href` and `badge` (a count, or `true` for a dot).",
      extends: "nav",
      props: [
        { name: "orientation", type: `"vertical" | "horizontal"`, default: `"vertical"`, description: "Strip direction." },
        { name: "tooltipSide", type: `"right" | "left" | "top" | "bottom"`, description: "Where item tooltips open." },
      ],
    },
  ],
} satisfies ComponentDoc;
