import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: [
    "Several bars or cards pinned to the bottom (consent, media, unsaved changes) that must not cover each other.",
    "Keeping floating buttons and toasts above whatever is pinned to the bottom.",
  ],
  whenNotToUse: [
    "A single toast: Toast already lifts itself above the stack.",
    "Content that belongs in the page flow.",
  ],
  accessibility: [
    "The stack only arranges items; each item keeps its own role and label.",
    "It keeps clear of the home indicator with the safe-area inset.",
  ],
  usage: {
    imports: `import { BottomStackItem } from "@/components/ui/bottom-stack"`,
    code: `<BottomStackItem order={10}>
  <UnsavedChangesBar />
</BottomStackItem>`,
  },
  composition: `BottomStack
└── BottomStackItem`,
  examples: [
    {
      id: "own-item",
      title: "Your Own Item",
    },
  ],
  notes: [
    {
      title: "Offset",
      body: "The stack writes its height to `--bottom-overlay-offset` on `<html>` (or on its container when it isn't fixed). Lift your own overlays with `bottom: calc(var(--bottom-overlay-offset, 0px) + 1rem)`, or use the `pb-bottom-overlay` utility.",
    },
  ],
  api: [
    {
      name: "BottomStack",
      description: `The column, placed by you. Optional: items create one on \`<body>\` when none is mounted. Add \`class="absolute"\` to keep it inside a positioned container.`,
      extends: "div",
      props: [],
    },
    {
      name: "BottomStackItem",
      description: "Portals its children into the stack.",
      extends: "div",
      props: [
        {
          name: "order",
          type: "number",
          default: "0",
          description: "Higher sits closer to the bottom edge.",
        },
      ],
    },
  ],
} satisfies ComponentDoc;
