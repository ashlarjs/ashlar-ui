import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: [
    "Lists, menus, sidebars and tab rows where one background gliding between items reads calmer than each item lighting up on its own.",
    "Showing the selected item and previewing the hovered one with the same shape.",
  ],
  whenNotToUse: [
    "A two- or three-way switch in a form: use a segmented control.",
    "Touch-first screens: hover does nothing there, so only the selection shows.",
  ],
  accessibility: [
    "The moving background is decoration (aria-hidden); state still lives on the items, such as aria-current or aria-checked.",
    "Keyboard focus moves it like hover does, and focus rings stay on the items.",
    "Under reduced motion it appears and moves without sliding.",
  ],
  usage: {
    imports: `import { Highlight, HighlightItem } from "@/components/ui/highlight"`,
    code: `<Highlight value={page()} class="flex flex-col gap-0.5">
  <HighlightItem as="a" href="/projects" value="projects">Projects</HighlightItem>
  <HighlightItem as="a" href="/team" value="team">Team</HighlightItem>
</Highlight>`,
  },
  examples: [
    { id: "tabs", title: "Tab Row", description: "Selection only (hover off), styled as a raised thumb on a track." },
    { id: "grid", title: "Grid", description: "Hover only, across a grid of cards, on plain elements marked data-highlight-item." },
    { id: "existing-list", title: "Existing Markup", description: "Wraps a list as it is; itemSelector picks the rows." },
  ],
  api: [
    {
      name: "Highlight",
      description: "The container. It finds its items by selector, so they can be any elements inside it.",
      props: [
        { name: "value", type: "string | null", description: "The selected item's value; the highlight rests on it. Empty for hover only." },
        { name: "hover", type: "boolean", default: "true", description: "Follow the pointer and keyboard focus." },
        { name: "itemSelector", type: "string", default: '"[data-highlight-item]"', description: "Which descendants count as items." },
        { name: "valueAttribute", type: "string", default: '"data-value"', description: "The attribute holding an item's value." },
        { name: "highlightClass", type: "string", description: "Classes for the moving background: colour, radius, shadow." },
        { name: "onHighlightChange", type: "(value: string | null) => void", description: "The item the highlight moved to, or null when it hid." },
        { name: "as", type: "ValidComponent", default: '"div"' },
      ],
      dataAttributes: [{ name: "data-visible", description: "On the highlight while it shows." }],
    },
    {
      name: "HighlightItem",
      description: "An item. Any element with data-highlight-item works the same.",
      props: [
        { name: "value", type: "string", description: "Matched against Highlight's value." },
        { name: "disabled", type: "boolean", description: "The highlight skips it." },
        { name: "as", type: "ValidComponent", default: '"div"' },
      ],
      dataAttributes: [{ name: "data-highlighted", description: "On the item under the highlight, for its text colour." }],
    },
  ],
} satisfies ComponentDoc;
