import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: [
    "Conversations, saved views, projects or channels where people keep a few favourites on top.",
    "Any list where pinning should visibly move the item, so people see where it went.",
  ],
  whenNotToUse: [
    "Free ordering of every row: use a sortable list.",
    "Favourites that live in a different place, such as a sidebar: store the pins and render that place yourself.",
  ],
  accessibility: [
    "The pin button is a toggle (aria-pressed) named after its item.",
    "Focus follows the button to the item's new place, and each pin, unpin or refusal is announced.",
    "Each section is labelled by its title. Under reduced motion items move without gliding.",
  ],
  usage: {
    imports: `import { PinnedList, PinToggle } from "@/components/ui/pinned-list"`,
    code: `<PinnedList items={chats} defaultPinned={["ops"]} getLabel={(c) => c.name}>
  {(chat, pin) => (
    <div class="flex items-center gap-2 px-3 py-2">
      <span class="flex-1">{chat.name}</span>
      <PinToggle pinned={pin.pinned} label={chat.name} onClick={pin.toggle} />
    </div>
  )}
</PinnedList>`,
  },
  examples: [
    { id: "limit", title: "Limit and Empty State", description: "Controlled pins, at most three, with a hint while nothing is pinned." },
  ],
  api: [
    {
      name: "PinnedList",
      description: "Renders a pinned section above the rest and glides items between them.",
      props: [
        { name: "items", type: "readonly T[]", required: true, description: "Every item, each with a string `id`." },
        { name: "children", type: "(item: T, pin: { pinned; toggle }) => JSX.Element", required: true, description: "Renders a row." },
        { name: "pinned", type: "readonly string[]", description: "Pinned ids in pin order (controlled)." },
        { name: "defaultPinned", type: "readonly string[]", description: "Initial pins (uncontrolled)." },
        { name: "onPinnedChange", type: "(pinned: string[]) => void" },
        { name: "maxPinned", type: "number", description: "Refuse more pins than this, with an announcement." },
        { name: "getLabel", type: "(item: T) => string", description: "Item names for announcements." },
        { name: "pinnedTitle", type: "JSX.Element | null", default: '"Pinned"', description: "Null hides it." },
        { name: "restTitle", type: "JSX.Element | null", default: '"All"', description: "Shown while the pinned section shows, or always when set. Null hides it." },
        { name: "pinnedEmpty", type: "JSX.Element", description: "Keeps the pinned section with this hint when nothing is pinned." },
        { name: "label", type: "string", description: "Accessible name for the list." },
        { name: "itemClass", type: "string", description: "Classes for each row's li." },
      ],
    },
    {
      name: "PinToggle",
      description: "A small pin button, outline when unpinned and filled when pinned.",
      props: [
        { name: "pinned", type: "boolean", required: true },
        { name: "label", type: "string", description: "The item's name, for the button's label." },
        { name: "reveal", type: '"hover" | "always"', default: '"hover"', description: "Hover shows an unpinned toggle on row hover or focus (always on touch); always keeps a muted outline pin, for dense lists with a trailing column." },
      ],
      dataAttributes: [{ name: "data-pinned", description: "While pinned." }],
    },
  ],
} satisfies ComponentDoc;
