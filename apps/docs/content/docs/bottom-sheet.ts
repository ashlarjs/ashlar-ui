import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: [
    "Details, filters or actions on phones, where a panel from the bottom is easy to reach.",
    "Content that should peek at one height and expand to another.",
  ],
  whenNotToUse: [
    "Wide screens with plenty of room: use Dialog or Drawer.",
    "A short choice: use Menu or Alert Dialog.",
  ],
  accessibility: [
    "The sheet is a modal `dialog` named by `BottomSheetTitle`; focus is trapped inside.",
    "The handle is a button: pressing it cycles the snap heights, and its label says what it does.",
    "Esc, a backdrop press or a drag down closes it unless `dismissible` is false.",
    "A non-modal sheet (`modal={false}`) neither traps focus nor hides the page from assistive tech; give it a visible way to close.",
  ],
  usage: {
    imports: `import { BottomSheet, BottomSheetBody, BottomSheetContent, BottomSheetHeader, BottomSheetTitle, BottomSheetTrigger } from "@/components/ui/bottom-sheet"`,
    code: `<BottomSheet snapPoints={[0.5, 0.92]}>
  <BottomSheetTrigger as={Button} variant="secondary">Open</BottomSheetTrigger>
  <BottomSheetContent>
    <BottomSheetHeader>
      <BottomSheetTitle>Trip day</BottomSheetTitle>
    </BottomSheetHeader>
    <BottomSheetBody>…</BottomSheetBody>
  </BottomSheetContent>
</BottomSheet>`,
  },
  composition: `BottomSheet
├── BottomSheetTrigger
└── BottomSheetContent
    ├── BottomSheetHandle
    ├── BottomSheetHeader
    │   ├── BottomSheetTitle
    │   └── BottomSheetDescription
    ├── BottomSheetBody
    └── BottomSheetFooter
        └── BottomSheetClose`,
  examples: [
    {
      id: "single-snap",
      title: "Single Snap",
    },
    {
      id: "controlled-snap",
      title: "Controlled Snap",
    },
    {
      id: "non-dismissible",
      title: "Non-dismissible",
    },
    {
      id: "without-handle",
      title: "Without Handle",
    },
    {
      id: "scrolling-content",
      title: "Scrolling Content",
      description: "BottomSheetBody scrolls; the handle and header still drag the sheet.",
    },
    {
      id: "form",
      title: "Form",
      description: "Inputs inside a sheet. On a phone the sheet lifts above the on-screen keyboard.",
    },
    {
      id: "handle-only",
      title: "Handle Only",
      description: "`handleOnly` leaves drags inside the sheet to its content, here two sliders.",
    },
    {
      id: "nested",
      title: "Nested",
      description: "A sheet with `nested`, opened from inside another, scales its parent back and follows its drag.",
    },
    {
      id: "non-modal",
      title: "Non-modal",
      description: "`modal={false}`: no backdrop, no focus trap, and the page behind keeps working.",
    },
    {
      id: "always-visible",
      title: "Always Visible",
      description: "Non-modal, not dismissible and mounted in a `container`, the sheet lives inside one panel and rests at its lowest height.",
    },
    {
      id: "fade-from-index",
      title: "Fade From Index",
      description: "With `fadeFromIndex={1}` the backdrop is clear at the lowest height and darkens as the sheet rises.",
    },
    {
      id: "scaled-background",
      title: "Scaled Background",
      description: "`scaleBackground` draws the element marked `data-drawer-wrapper` back behind the sheet.",
    },
    {
      id: "dynamic",
      title: "Dynamic",
      description: "`floating` with no `snapPoints`: the sheet stands off the edges, sizes to its content and eases between views wrapped in AutoHeight.",
    },
  ],
  notes: [
    {
      title: "Vite setup",
      body: "`@sinhong2011/solid-drawer` publishes its Solid source under the `solid` export condition. If Vite pre-bundles it, the drawer's JSX is compiled for React and every drawer fails to render. Add `optimizeDeps: { exclude: [\"@sinhong2011/solid-drawer\"] }` to `vite.config.ts` (in Astro, under `vite` in `astro.config.mjs`) so it goes through the Solid plugin instead.",
    },
    {
      title: "Motion",
      body: "The sheet rises from the bottom edge and settles at a snap height on the system curve. It follows the finger, rubber-bands past its tallest height, and a flick carries it to the next height or away. The handle steps up a height per tap or Enter, and from the tallest back to the first.",
    },
  ],
  api: [
    {
      name: "BottomSheet",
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
          name: "snapPoints",
          type: "number[]",
          default: "[0.5, 0.92]",
          description: "Visible heights as fractions of the viewport, smallest first. A `floating` sheet without them sizes to its content.",
        },
        {
          name: "defaultSnap",
          type: "number",
          default: "0",
        },
        {
          name: "snap",
          type: "number",
          description: "Controlled snap index.",
        },
        {
          name: "onSnapChange",
          type: "(index: number) => void",
        },
        {
          name: "dismissible",
          type: "boolean",
          default: "true",
        },
        {
          name: "fadeFromIndex",
          type: "number",
          default: "0",
          description: "Snap index from which the backdrop is fully dark; below it the backdrop fades with the sheet.",
        },
        {
          name: "scaleBackground",
          type: "boolean",
          default: "false",
          description: "Draw the element marked `data-drawer-wrapper` back behind the sheet, as phones do.",
        },
        {
          name: "modal",
          type: "boolean",
          default: "true",
          description: "Hold focus, show the backdrop and pin the page. False leaves the page live underneath, with no backdrop.",
        },
        {
          name: "handleOnly",
          type: "boolean",
          default: "false",
          description: "Only the handle starts a drag, so content such as a map or slider keeps its own touches.",
        },
        {
          name: "nested",
          type: "boolean",
          default: "false",
          description: "Opened from inside another sheet: the parent scales back and follows this sheet's drag.",
        },
        {
          name: "floating",
          type: "boolean",
          default: "false",
          description: "Stand off the screen edges with every corner rounded. Without `snapPoints` the sheet sizes to its content and follows it as it changes.",
        },
        {
          name: "container",
          type: "HTMLElement",
          description: "Mount into this element and measure heights against it instead of the window, so the sheet stays inside a panel.",
        },
      ],
    },
    {
      name: "BottomSheetTrigger",
      extends: "Drawer.Trigger",
      extendsHref: "https://github.com/sinhong2011/solid-drawer",
      props: [],
    },
    {
      name: "BottomSheetContent",
      description: "Portal, backdrop and sheet up to 36rem wide (28rem when floating, where `class` styles the floating panel).",
      extends: "Drawer.Content",
      extendsHref: "https://github.com/sinhong2011/solid-drawer",
      props: [
        {
          name: "showHandle",
          type: "boolean",
          default: "true",
        },
      ],
    },
    {
      name: "BottomSheetHandle",
      description: "Grip button: drag to resize or dismiss, press to cycle snap points.",
      extends: "button",
      props: [],
    },
    {
      name: "BottomSheetHeader",
      extends: "div",
      props: [],
    },
    {
      name: "BottomSheetBody",
      extends: "div",
      props: [],
    },
    {
      name: "BottomSheetFooter",
      extends: "div",
      props: [],
    },
    {
      name: "BottomSheetTitle",
      extends: "Drawer.Title",
      extendsHref: "https://github.com/sinhong2011/solid-drawer",
      props: [],
    },
    {
      name: "BottomSheetDescription",
      extends: "Drawer.Description",
      extendsHref: "https://github.com/sinhong2011/solid-drawer",
      props: [],
    },
    {
      name: "BottomSheetClose",
      extends: "Drawer.Close",
      extendsHref: "https://github.com/sinhong2011/solid-drawer",
      props: [],
    },
  ],
} satisfies ComponentDoc;
