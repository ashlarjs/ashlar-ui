import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: [
    "Readers need to inspect a linked page, doc, issue or record without losing their place or scroll position.",
    "A workspace or documentation site has dense cross-references where full navigation breaks reading flow.",
  ],
  whenNotToUse: [
    "Use Hover Card for a brief summary that needs no scrolling or interaction.",
    "Use Dialog or Drawer for forms, confirmations or side-by-side editing.",
  ],
  accessibility: [
    "Built on Dialog: traps focus inside the peek window, restores focus to the trigger link on close and names the dialog from its title.",
    "Escape and Cmd/Ctrl + Enter are forwarded from same-origin iframes so keyboard shortcuts still work after clicking inside the preview.",
  ],
  keyboard: [
    { keys: "Option / Alt + Click", action: "Open any matching link inside GlanceProvider" },
    { keys: "Escape", action: "Close Glance and return focus to the trigger" },
    { keys: "⌘ / Ctrl + Enter", action: "Expand Glance into a full-page visit" },
  ],
  rtl: true,
  usage: {
    imports: 'import { GlanceProvider, GlanceLink } from "@/components/ui/glance"',
    code: `<GlanceProvider onExpand={(target) => target.href && navigate(target.href)}>
  <p>
    Option/Alt+Click any <a href="/docs/tabs">internal link</a>, or click a{" "}
    <GlanceLink href="/docs/progress" trigger="click">quick peek</GlanceLink>.
  </p>
</GlanceProvider>`,
  },
  examples: [],
  notes: [
    {
      title: "Two content modes",
      body: "Pass `render` on a GlanceLink or `resolve` on GlanceProvider to mount live SolidJS views directly with zero iframe overhead. When no renderer is returned, Glance embeds `embedHref ?? href` in a framed preview with a loading bar and reload button.",
    },
    {
      title: "Floating action rail",
      body: "On desktop, Zen Browser-style circular controls float outside the top-end corner (Close, Expand to full page, Open in new tab, Copy link, plus any custom `actions`). On compact viewports the same controls fold into the top bar.",
    },
    {
      title: "Container transform",
      body: "Glance opens and closes with a 12-step FLIP + uniform-scale `clip-path` morph (`cubic-bezier(0.32, 0.72, 0, 1)`), expanding out from the trigger's live bounds without squishing inner content and retracting smoothly back into it on close (with interruptible mid-flight reversal). Under reduced motion it cross-fades in place.",
    },
  ],
  api: [
    {
      name: "GlanceProvider",
      props: [
        { name: "children", type: "JSX.Element", required: true },
        { name: "modifier", type: '"alt" | "shift" | "meta" | "ctrl" | "click"', default: '"alt"', description: "Gesture that opens intercepted links in Glance." },
        { name: "intercept", type: "boolean", default: "true", description: "Automatically intercept matching <a> clicks when modifier is held." },
        { name: "match", type: "(anchor: HTMLAnchorElement, url: URL) => boolean", description: "Filter which intercepted links can open in Glance. Defaults to same-origin HTTP(S) links." },
        { name: "resolve", type: "(target: GlanceTarget) => GlanceTarget | undefined", description: "Transform a target or return a custom SolidJS `render` view." },
        { name: "onExpand", type: "(target: GlanceTarget) => void", description: "Promote Glance to a full-page visit (e.g. via your router)." },
        { name: "size", type: '"md" | "lg" | "xl"', default: '"lg"' },
        { name: "showBar", type: "boolean", default: "true" },
        { name: "labels", type: "GlanceLabels" },
      ],
    },
    {
      name: "GlanceLink",
      props: [
        { name: "href", type: "string", required: true },
        { name: "glanceTitle", type: "string", description: "Title shown in Glance's top bar." },
        { name: "glanceSubtitle", type: "string", description: "Secondary label beside the title." },
        { name: "render", type: "() => JSX.Element", description: "Custom SolidJS view for this link." },
        { name: "trigger", type: '"alt" | "shift" | "meta" | "ctrl" | "click"', description: "Override the provider's modifier; use \"click\" for direct one-click peeking." },
        { name: "cue", type: "boolean", description: "Show a subtle inline eye icon. Defaults to true when trigger=\"click\"." },
      ],
    },
    {
      name: "Glance",
      props: [
        { name: "open", type: "boolean", required: true },
        { name: "onOpenChange", type: "(open: boolean) => void", required: true },
        { name: "href", type: "string" },
        { name: "embedHref", type: "string", description: "Optional iframe URL when different from `href` (e.g. stripped chrome)." },
        { name: "title", type: "string" },
        { name: "subtitle", type: "string" },
        { name: "origin", type: "GlanceOrigin | null", description: "Trigger bounding rect for origin-anchored motion." },
        { name: "onExpand", type: "() => void" },
        { name: "actions", type: "JSX.Element", description: "Extra buttons appended to the floating action rail." },
        { name: "size", type: '"md" | "lg" | "xl"', default: '"lg"' },
        { name: "showBar", type: "boolean", default: "true" },
        { name: "sandbox", type: "string" },
        { name: "labels", type: "GlanceLabels" },
      ],
    },
  ],
} satisfies ComponentDoc;
