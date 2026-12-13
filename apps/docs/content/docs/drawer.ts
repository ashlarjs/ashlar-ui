import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: [
    "Settings, details or navigation that sit beside the page without leaving it.",
    "A long form or list that needs more room than a popover.",
  ],
  whenNotToUse: [
    "A short question: use Alert Dialog.",
    "Content anchored to the bottom on phones: use Bottom Sheet.",
    "A few fields next to a button: use Popover.",
  ],
  accessibility: [
    "The panel is a modal `dialog` named by `DrawerTitle`; focus is trapped inside.",
    "Esc, a backdrop press or a swipe back toward the edge closes it; focus returns to the trigger.",
    `The close button is labelled "Close" (set \`closeLabel\` to translate).`,
  ],
  usage: {
    imports: `import { Drawer, DrawerBody, DrawerContent, DrawerHeader, DrawerTitle, DrawerTrigger } from "@/components/ui/drawer"`,
    code: `<Drawer side="right">
  <DrawerTrigger as={Button} variant="secondary">Open</DrawerTrigger>
  <DrawerContent>
    <DrawerHeader>
      <DrawerTitle>Settings</DrawerTitle>
    </DrawerHeader>
    <DrawerBody>…</DrawerBody>
  </DrawerContent>
</Drawer>`,
  },
  composition: `Drawer
├── DrawerTrigger
└── DrawerContent
    ├── DrawerHeader
    │   ├── DrawerTitle
    │   └── DrawerDescription
    ├── DrawerBody
    └── DrawerFooter
        └── DrawerClose`,
  examples: [
    {
      id: "navigation",
      title: "Navigation",
    },
    {
      id: "controlled",
      title: "Controlled",
    },
    {
      id: "no-close-button",
      title: "Without Close Button",
    },
    {
      id: "scrolling",
      title: "Scrolling Body",
    },
    {
      id: "edges",
      title: "Any Edge",
    },
    {
      id: "nested",
      title: "Nested",
    },
  ],
  notes: [
    {
      title: "Vite setup",
      body: "`@sinhong2011/solid-drawer` publishes its Solid source under the `solid` export condition. If Vite pre-bundles it, the drawer's JSX is compiled for React and every drawer fails to render. Add `optimizeDeps: { exclude: [\"@sinhong2011/solid-drawer\"] }` to `vite.config.ts` (in Astro, under `vite` in `astro.config.mjs`) so it goes through the Solid plugin instead.",
    },
    {
      title: "Motion",
      body: "The panel slides in from its edge on the system curve and follows the pointer while dragged, rubber-banding past open. Let go past a quarter of the way, or flick it, and it closes; otherwise it springs back. The backdrop darkens and lightens with its position. With reduced motion it cuts in and out.",
    },
  ],
  api: [
    {
      name: "Drawer",
      description: "Root.",
      extends: "Drawer.Root",
      extendsHref: "https://github.com/sinhong2011/solid-drawer",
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
          type: `"left" | "right" | "top" | "bottom"`,
          default: `"right"`,
        },
        {
          name: "modal",
          type: "boolean",
          default: "true",
          description: "Backdrop, focus held inside and the page pinned. `false` leaves the page usable.",
        },
        {
          name: "dismissible",
          type: "boolean",
          default: "true",
          description: "Allow a drag, Esc or a press outside to close it. `DrawerClose` always can.",
        },
        {
          name: "scaleBackground",
          type: "boolean",
          default: "false",
          description: "Draw the element marked `data-drawer-wrapper` back behind the drawer.",
        },
      ],
    },
    {
      name: "DrawerNested",
      description: "A drawer opened from inside another. Same props as `Drawer`; the outer drawer draws back while it is open.",
      props: [],
    },
    {
      name: "DrawerTrigger",
      extends: "Drawer.Trigger",
      extendsHref: "https://github.com/sinhong2011/solid-drawer",
      props: [],
    },
    {
      name: "DrawerContent",
      description: "Portal, backdrop and an inset panel up to 24rem wide.",
      extends: "Drawer.Content",
      extendsHref: "https://github.com/sinhong2011/solid-drawer",
      props: [
        {
          name: "showClose",
          type: "boolean",
          default: "true",
        },
        {
          name: "closeLabel",
          type: "string",
          default: `"Close"`,
        },
      ],
      dataAttributes: [
        {
          name: "data-drawer-direction",
          description: "The edge it comes from, on the moving strip (`data-slot=drawer`).",
        },
        {
          name: "data-state",
          description: "`open` or `closed`; stays mounted through the slide out.",
        },
        {
          name: "data-transition-state",
          description: "`opening`, `closing`, `snapping` or `resizing` while it moves.",
        },
        {
          name: "data-dragging",
          description: "Present while it follows the pointer.",
        },
      ],
    },
    {
      name: "DrawerHeader",
      extends: "div",
      props: [],
    },
    {
      name: "DrawerBody",
      description: "Scrolls when the content is taller than the panel.",
      extends: "div",
      props: [],
    },
    {
      name: "DrawerFooter",
      extends: "div",
      props: [],
    },
    {
      name: "DrawerTitle",
      extends: "Drawer.Title",
      extendsHref: "https://github.com/sinhong2011/solid-drawer",
      props: [],
    },
    {
      name: "DrawerDescription",
      extends: "Drawer.Description",
      extendsHref: "https://github.com/sinhong2011/solid-drawer",
      props: [],
    },
    {
      name: "DrawerClose",
      extends: "Drawer.Close",
      extendsHref: "https://github.com/sinhong2011/solid-drawer",
      props: [],
    },
  ],
} satisfies ComponentDoc;
