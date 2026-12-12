import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: [
    "Open documents, threads or panels that people switch between, close and rearrange, like an editor's tab bar.",
  ],
  whenNotToUse: [
    "Switching views of one page's content: use Tabs.",
    "Top-level app sections on a phone: use TabBar.",
  ],
  accessibility: [
    "`tablist` of `tab`s with one tabbable at a time; Left/Right move and select, Home/End jump to the ends.",
    "Delete or Backspace closes the focused tab; Alt+Left/Right moves it when the strip is reorderable.",
    "The close button is named \"Close tab\" from the locale and stays out of the Tab order, since Delete does the same.",
    "The unsaved dot is an image named \"Has changes\"; the selected tab is marked by `aria-selected`, not only the raised chip.",
  ],
  usage: {
    imports: `import { TabStrip, TabStripItem } from "@/components/ui/tab-strip"`,
    code: `<TabStrip value={active} onValueChange={setActive} order={order} onReorder={setOrder} onClose={close}>
  {order.map((id) => (
    <TabStripItem key={id} value={id} icon={<FileIcon />}>{titles[id]}</TabStripItem>
  ))}
</TabStrip>`,
  },
  composition: `TabStrip
└── TabStripItem`,
  examples: [
    {
      id: "pill",
      title: "Pill",
    },
    {
      id: "overflow",
      title: "Overflow",
    },
  ],
  notes: [
    {
      title: "Reorder",
      body: "Pass `order` and `onReorder` and render children in that order to enable reordering: drag a tab onto another, or press Alt+Left / Alt+Right on a focused tab. On touch screens a swipe scrolls the strip instead, so dragging is off and tabs and close buttons grow to 32px and 24px targets. Without them the strip is static.",
    },
    {
      title: "Overflow",
      body: "Extra tabs scroll sideways and the selected tab is kept in view.",
    },
    {
      title: "Long titles",
      body: "A truncated title shows its full text as a native tooltip on hover. Pass `hint` to show other text, or `hint={false}` to turn it off.",
    },
    {
      title: "Closing",
      body: "With `onClose`, tabs show a close button on hover (always on the selected tab), close on middle click, and on ⌫ / Delete when focused. Set `closable={false}` on a tab to keep it.",
    },
    {
      title: "Keyboard",
      body: "The strip is a `tablist`. ← / → move and select, Home / End jump to the ends, and Enter or Space selects.",
    },
  ],
  api: [
    {
      name: "TabStrip",
      extends: "div",
      props: [
        {
          name: "value",
          type: "string | null",
          description: "Selected tab (controlled).",
        },
        {
          name: "defaultValue",
          type: "string | null",
          description: "Initial tab (uncontrolled).",
        },
        {
          name: "onValueChange",
          type: "(value: string) => void",
          description: "Called when a tab is selected.",
        },
        {
          name: "order",
          type: "string[]",
          description: "Tab values in display order; enables drag to reorder with `onReorder`.",
        },
        {
          name: "onReorder",
          type: "(order: string[]) => void",
          description: "Called with the new order after a drop or Alt+Arrow.",
        },
        {
          name: "onClose",
          type: "(value: string) => void",
          description: "Shows close buttons and handles middle click / Delete.",
        },
        {
          name: "variant",
          type: `"default" | "pill"`,
          default: `"default"`,
          description: "Raised card (document tabs on the window band) or fill (panel tabs).",
        },
        {
          name: "actions",
          type: "JSX.Element",
          description: "Pinned after the scrolling tabs.",
        },
      ],
    },
    {
      name: "TabStripItem",
      extends: "div",
      props: [
        {
          name: "value",
          type: "string",
          required: true,
          description: "Identifies the tab.",
        },
        {
          name: "icon",
          type: "JSX.Element",
          description: "Leading glyph, sized to 14px.",
        },
        {
          name: "closable",
          type: "boolean",
          description: "Override whether this tab shows a close button.",
        },
        {
          name: "indicator",
          type: "boolean",
          description: "Primary dot after the label.",
        },
        {
          name: "disabled",
          type: "boolean",
          description: "Dim and skip the tab.",
        },
        {
          name: "hint",
          type: "string | false",
          description: "Full text shown on hover while the title is truncated. Defaults to the title; `false` turns it off.",
        },
      ],
      dataAttributes: [
        {
          name: "data-selected",
          description: "Present on the selected tab.",
        },
      ],
    },
  ],
} satisfies ComponentDoc;
