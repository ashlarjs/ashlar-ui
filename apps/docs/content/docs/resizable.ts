import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: [
    "Editor-style layouts where the reader decides how much room each pane gets.",
  ],
  whenNotToUse: [
    "Fixed layouts: use CSS grid.",
    "A drawer that slides over the page: use `Sheet`.",
  ],
  accessibility: [
    "Each handle is a `separator` with its value, min and max.",
    "Arrow keys resize by `keyboardStep`, Home and End go to the limits, Enter collapses a collapsible panel.",
  ],
  usage: {
    imports: `import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from "@/components/ui/resizable"`,
    code: `<ResizablePanelGroup>
  <ResizablePanel defaultSize={30}>…</ResizablePanel>
  <ResizableHandle withHandle />
  <ResizablePanel defaultSize={70}>…</ResizablePanel>
</ResizablePanelGroup>`,
  },
  examples: [],
  api: [
    {
      name: "ResizablePanelGroup",
      extends: "div",
      props: [
        {
          name: "direction",
          type: '"horizontal" | "vertical"',
        },
        {
          name: "autoSaveId",
          type: "string",
          description:
            'Persists sizes in `localStorage["resizable:<autoSaveId>"]`.',
        },
        {
          name: "onLayout",
          type: "(sizes: number[]) => void",
          description:
            "Called with every pane's size in percent, in order, whenever the layout changes.",
        },
        {
          name: "keyboardStep",
          type: "number",
          default: "5",
          description: "How far an arrow key moves a handle, in percent.",
        },
      ],
    },
    {
      name: "ResizablePanel",
      extends: "div",
      props: [
        {
          name: "id",
          type: "string",
          description: "Stable id, used for `aria-controls` on the handle.",
        },
        {
          name: "defaultSize",
          type: "ResizableSize",
          description:
            "Initial size; panels without one share the remaining space.",
        },
        {
          name: "minSize",
          type: "ResizableSize",
        },
        {
          name: "maxSize",
          type: "ResizableSize",
        },
        {
          name: "collapsible",
          type: "boolean",
          description:
            "Dragging well past `minSize` (or Enter on the handle) snaps the panel to `collapsedSize`.",
        },
        {
          name: "collapsedSize",
          type: "ResizableSize",
        },
        {
          name: "onCollapsedChange",
          type: "(collapsed: boolean) => void",
        },
      ],
    },
    {
      name: "ResizableHandle",
      extends: "button",
      props: [
        {
          name: "variant",
          type: '"line" | "hidden"',
          description:
            "`line`: 1px hairline (default). `hidden`: no line at rest (a sidebar edge); the guide still shows on hover and drag.",
        },
        {
          name: "withHandle",
          type: "boolean",
          description: "Show a small grip in the middle of the divider.",
        },
      ],
    },
  ],
} satisfies ComponentDoc;
