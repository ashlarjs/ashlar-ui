import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: [
    "Switching between a few views of the same object without leaving the page.",
    "Settings or detail screens split into sections a user visits one at a time.",
  ],
  whenNotToUse: [
    "Changing a value such as a filter or chart type: use SegmentedControl, which is a radio group.",
    "Moving between pages with their own URLs: use TabBar links or SidebarNav.",
    "More than about seven sections: use SidebarNav or an Outline.",
  ],
  accessibility: [
    "The list is a `tablist`, each tab a `tab` with `aria-selected`, each panel a `tabpanel` labelled by its tab.",
    "Arrow keys move between tabs and wrap; `Home` and `End` jump to the ends; disabled tabs are skipped.",
    "Only the selected tab is in the tab order, so `Tab` moves from the list into the panel.",
    "Icon-only tabs need an `aria-label`.",
  ],
  usage: {
    imports: `import { Tabs, TabsList, TabsPanel, TabsTab } from "@/components/ui/tabs"`,
    code: `<Tabs defaultValue="account">
  <TabsList>
    <TabsTab value="account">Account</TabsTab>
    <TabsTab value="billing">Billing</TabsTab>
  </TabsList>
  <TabsPanel value="account">Your profile and sign-in.</TabsPanel>
  <TabsPanel value="billing">Invoices and payment.</TabsPanel>
</Tabs>`,
  },
  composition: `Tabs
├── TabsList
│   └── TabsTab
└── TabsPanel`,
  examples: [
    {
      id: "controlled",
      title: "Controlled",
      description: "Use when the URL or other UI decides which tab is open.",
    },
    {
      id: "disabled",
      title: "Disabled",
    },
    {
      id: "full-width",
      title: "Full Width",
    },
    {
      id: "vertical",
      title: "Vertical",
      description: "Use for settings pages with many sections.",
    },
    {
      id: "icon-only",
      title: "Icon Only",
    },
    {
      id: "sizes",
      title: "Sizes",
      description: "Match the toolbar the tabs sit in.",
    },
    {
      id: "underline",
      title: "Underline",
      description: "Use for page-level sections, where a filled track would compete with the content.",
    },
    {
      id: "ghost",
      title: "Ghost",
      description: "Use inside a card header, where the card already draws the edge.",
    },
  ],
  notes: [
    {
      title: "Motion",
      body: "The indicator slides over 300ms ease-out. Under `prefers-reduced-motion: reduce` it jumps without sliding.",
    },
    {
      title: "Keyboard",
      body: "`ArrowLeft` / `ArrowRight` (or `ArrowUp` / `ArrowDown` when vertical) move focus between tabs (looping), `Home` / `End` jump to the ends, and `Enter` or `Space` activates the focused tab.",
    },
  ],
  api: [
    {
      name: "Tabs",
      description: "Column wrapper with a 12px gap between list and panels; a row when vertical.",
      extends: "Tabs.Root",
      extendsHref: "https://kobalte.dev/docs/core/components/tabs",
      props: [
        {
          name: "defaultValue",
          type: "string",
          description: "Tab selected on first render.",
        },
        {
          name: "value",
          type: "string",
          description: "Controlled selected tab.",
        },
        {
          name: "activationMode",
          type: `"automatic" | "manual"`,
          default: `"automatic"`,
          description: "`automatic` selects a tab as soon as arrow keys focus it; `manual` waits for `Enter` or `Space`.",
        },
        {
          name: "orientation",
          type: `"horizontal" | "vertical"`,
          default: `"horizontal"`,
          description: "Lays the list out as a row or a column; the indicator and arrow keys follow it.",
        },
        {
          name: "onChange",
          type: "(value: string) => void",
          description: "Called when the selected tab changes.",
        },
      ],
    },
    {
      name: "TabsList",
      description: "Segmented track. Renders the sliding indicator after its children; a row that overflows scrolls sideways.",
      extends: "Tabs.List",
      extendsHref: "https://kobalte.dev/docs/core/components/tabs",
      props: [
        {
          name: "size",
          type: `"xs" | "sm" | "default" | "lg"`,
          default: `"default"`,
          description: "Height 24 / 28 / 32 / 36px for the list, the Button heights. Applies to every tab.",
        },
        {
          name: "variant",
          type: `"default" | "underline" | "ghost"`,
          default: `"default"`,
          description: "`default` is a raised chip on a flat grey track; `underline` is a 2px bar on a hairline; `ghost` is a soft fill with no track.",
        },
      ],
      dataAttributes: [
        {
          name: "data-size",
          description: "The `size` value.",
        },
        {
          name: "data-variant",
          description: "The `variant` value.",
        },
      ],
    },
    {
      name: "TabsTab",
      description: "Sizes its icons to 16px.",
      extends: "Tabs.Trigger",
      extendsHref: "https://kobalte.dev/docs/core/components/tabs",
      props: [
        {
          name: "value",
          type: "string",
          description: "Matches the `TabsPanel` it shows.",
          required: true,
        },
        {
          name: "disabled",
          type: "boolean",
          default: "false",
          description: "Dim the tab, block selection and skip it in the keyboard order.",
        },
        {
          name: "iconOnly",
          type: "boolean",
          default: "false",
          description: "Square tab for a single icon. Give it an `aria-label`.",
        },
      ],
      dataAttributes: [
        {
          name: "data-selected",
          description: "Present on the selected tab.",
        },
        {
          name: "data-disabled",
          description: "Present when disabled.",
        },
        {
          name: "data-orientation",
          description: "`horizontal` or `vertical`, from the root.",
        },
      ],
    },
    {
      name: "TabsPanel",
      extends: "Tabs.Content",
      extendsHref: "https://kobalte.dev/docs/core/components/tabs",
      props: [
        {
          name: "value",
          type: "string",
          description: "The `TabsTab` value that shows this panel.",
          required: true,
        },
        {
          name: "forceMount",
          type: "boolean",
          default: "false",
          description: "Keep the panel in the DOM while hidden.",
        },
        {
          name: "typeset",
          type: `boolean | "docs" | "reading" | "chat"`,
          default: "false",
          description: "Turn prose styles back on for the panel content inside a `typeset` container, or name a preset when it stands alone.",
        },
      ],
    },
  ],
} satisfies ComponentDoc;
