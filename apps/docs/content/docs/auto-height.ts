import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: [
    "A panel whose content changes length, such as tabs, steps or a list that gains rows, where a jump would pull everything below it.",
    "Messages that appear under a field, so the rest of the form eases down instead of jumping.",
  ],
  whenNotToUse: [
    "Show and hide one section on demand: use a Collapsible or Accordion, which also handle the toggle and its state.",
    "Content that changes many times a second, such as live logs: let it grow without animation.",
  ],
  accessibility: [
    "It only animates size; roles, live regions and focus belong to the content.",
    "Overflow is clipped only while it moves, so focus rings inside are never cut off at rest.",
    "Under reduced motion the height changes at once.",
  ],
  usage: {
    imports: `import { AutoHeight } from "@/components/ui/auto-height"`,
    code: `<AutoHeight class="rounded-2xl bg-card" contentClass="p-4">
  <Show when={expanded()} fallback={<Summary />}>
    <Details />
  </Show>
</AutoHeight>`,
  },
  examples: [
    { id: "list", title: "Growing List", description: "Rows added and removed; the card eases to fit." },
    { id: "form-errors", title: "Form Errors", description: "A message appears under the field and the button eases down." },
  ],
  notes: [
    {
      title: "Padding goes inside",
      body: "Put padding on `contentClass`, not on the outer box: the inner wrapper is what gets measured, and the outer box takes exactly its height.",
    },
  ],
  api: [
    {
      name: "AutoHeight",
      description: "A box that eases to the height of its content whenever that content resizes.",
      props: [
        { name: "contentClass", type: "string", description: "Classes for the measured inner wrapper; padding goes here." },
        { name: "disabled", type: "boolean", default: "false", description: "Size to the content without animating." },
        { name: "onHeightChange", type: "(height: number) => void", description: "Called when the height settles after a change." },
      ],
      dataAttributes: [{ name: "data-moving", description: "While the height is animating (overflow is clipped then)." }],
    },
  ],
} satisfies ComponentDoc;
