import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: [
    "The left navigation of a docs site, settings area or app with many pages.",
    "Grouping pages into sections and folder-like groups that fold.",
  ],
  whenNotToUse: [
    "A handful of top-level destinations on a phone: use TabBar.",
    "Switching panels within one page: use Tabs.",
    "Headings within one page: use Outline.",
  ],
  accessibility: [
    "Wrap the list in `SidebarNavContent`, a `nav` landmark; give it an `aria-label`.",
    "The current row carries `aria-current=\"page\"`.",
    "Section toggles are buttons with `aria-expanded`; a toggle beside a linked label is named \"Toggle {label}\" from the locale.",
    "Every row and toggle is reachable with `Tab` and shows a focus ring.",
  ],
  usage: {
    imports: `import {
  SidebarNav,
  SidebarNavContent,
  SidebarNavLink,
  SidebarNavList,
  SidebarNavSearch,
  SidebarNavSection,
} from "@/components/ui/sidebar-nav"`,
    code: `<SidebarNav>
  <SidebarNavSearch shortcut="⌘K" onClick={openSearch} />
  <SidebarNavContent aria-label="Docs">
    <SidebarNavSection label="Getting started">
      <SidebarNavList>
        <SidebarNavLink href="/docs" active>Introduction</SidebarNavLink>
        <SidebarNavLink href="/docs/installation">Installation</SidebarNavLink>
      </SidebarNavList>
    </SidebarNavSection>
  </SidebarNavContent>
</SidebarNav>`,
  },
  composition: `SidebarNav
├── SidebarNavSearch
├── SidebarNavContent
│   └── SidebarNavSection            label, count, badge, href, active, icon
│       ├── SidebarNavList
│       │   └── SidebarNavLink       active, icon, badge
│       └── SidebarNavSection level="group"
└── SidebarNavFooter`,
  examples: [
    {
      id: "fill",
      title: "Filled surface",
    },
    {
      id: "captions",
      title: "Captions",
      description: "Use for long flat docs lists.",
    },
    {
      id: "icons",
      title: "Icons",
    },
    {
      id: "badges",
      title: "Badges",
      description: "Use to flag a new section or group, not only a page.",
    },
    {
      id: "icon-groups",
      title: "Icons and Groups",
    },
    {
      id: "linked-groups",
      title: "Linked Groups",
    },
    {
      id: "persisted",
      title: "Remembered Sections",
    },
  ],
  notes: [
    {
      title: "When to use",
      body: "For long page trees in docs, settings and admin sidebars. For a collapsible app rail with workspaces and panels, use [App Shell](/docs/app-shell).",
    },
    {
      title: "Icon alignment",
      body: "Rows align automatically when their section uses icons.",
    },
    {
      title: "Keyboard",
      body: "Section buttons expose their expanded state. The current page scrolls into view on mount.",
    },
  ],
  api: [
    {
      name: "SidebarNav",
      extends: "div",
      description: "Column that fills its container.",
      props: [
        {
          name: "variant",
          type: `"default" | "fill"`,
          default: `"default"`,
          description: "Use fill for an opaque shell surface.",
        },
        {
          name: "indicator",
          type: `"bar" | "fill"`,
          default: `"bar"`,
          description: "`fill` marks the current row with a stronger fill only and uses 32px rows.",
        },
      ],
    },
    {
      name: "SidebarNavSearch",
      extends: "button",
      description: "A field-shaped button that opens your search.",
      props: [
        {
          name: "shortcut",
          type: "JSX.Element",
          description: "Key cap at the end, such as `⌘K`.",
        },
        {
          name: "children",
          type: "JSX.Element",
          default: "`labels.searchPlaceholder`",
          description: "The field text. The default comes from the locale.",
        },
      ],
    },
    {
      name: "SidebarNavContent",
      extends: "nav",
      description: "The scrolling list. Give it an `aria-label`.",
      props: [],
    },
    {
      name: "SidebarNavSection",
      extends: "Collapsible.Root",
      extendsHref: "https://kobalte.dev/docs/core/components/collapsible",
      props: [
        {
          name: "label",
          type: "JSX.Element",
          required: true,
          description: "Heading text.",
        },
        {
          name: "count",
          type: "number",
          description: "Muted count after the label.",
        },
        {
          name: "badge",
          type: "JSX.Element",
          description: "Trailing content on the label row, such as a New badge. Same place and radius as on `SidebarNavLink`.",
        },
        {
          name: "level",
          type: `"section" | "group" | "label"`,
          default: `"section"`,
          description: "`group` is a smaller muted heading inside a section; `label` is a small medium-weight muted caption over flat rows that never folds; between rows it takes 8px more space above it.",
        },
        {
          name: "collapsible",
          type: "boolean",
          default: "true",
          description: "`false` drops the toggle and keeps it open.",
        },
        {
          name: "href",
          type: "string",
          description: "Makes the label a link to the section's own page; the chevron beside it still folds the rows.",
        },
        {
          name: "labelAs",
          type: "ValidComponent",
          description: "Element or component for the label link, such as your router's `Link`. Implies a link label.",
        },
        {
          name: "active",
          type: "boolean",
          default: "false",
          description: "Marks the label's page as current with the fill, the bar and `aria-current=\"page\"`.",
        },
        {
          name: "icon",
          type: "JSX.Element",
          description: "Leading icon in the same 16px slot as `SidebarNavLink`, muted until the label is hovered or current.",
        },
        {
          name: "toggleLabel",
          type: "string",
          description: "Name of the chevron button beside a linked label. Defaults to the locale's `toggleNamed(label)`.",
        },
      ],
    },
    {
      name: "SidebarNavList",
      extends: "ul",
      props: [],
    },
    {
      name: "SidebarNavLink",
      extends: "a",
      description: "A row inside its own `li`. Pass `as` for your router's link.",
      props: [
        {
          name: "active",
          type: "boolean",
          default: "false",
          description: "Marks the current page with a fill, a bar in the gutter and `aria-current=\"page\"`.",
        },
        {
          name: "icon",
          type: "JSX.Element",
          description: "Leading icon in a 16px slot, muted until the row is hovered or current.",
        },
        {
          name: "badge",
          type: "JSX.Element",
          description: "Trailing content, such as a New badge.",
        },
      ],
    },
    {
      name: "SidebarNavFooter",
      extends: "div",
      description: "Pinned under the list, above a hairline.",
      props: [],
    },
  ],
} satisfies ComponentDoc;
