import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: [
    "Work that moves through stages, such as tasks, deals or applicants.",
    "Small to medium boards where seeing every card at once matters.",
  ],
  whenNotToUse: [
    "Ordering one list: use a sortable stack.",
    "Hundreds of cards per stage, or many fields to compare: use a data table grouped by status.",
  ],
  accessibility: [
    "Cards are focusable. Space or Enter lifts a card, arrow keys move it (Left and Right change column), Space drops it and Escape puts it back.",
    "Every lift, move, drop and cancel is announced, with the column name and position.",
    "A column at its limit refuses drops, and the keyboard skips past it.",
    "Buttons and links inside a card stay clickable; pressing them never starts a drag.",
  ],
  usage: {
    imports: `import { Kanban, KanbanCardBody } from "@/components/ui/kanban"`,
    code: `<Kanban columns={stages} items={deals()} onItemsChange={setDeals} getItemLabel={(d) => d.name}>
  {(deal) => <KanbanCardBody title={deal.name} meta={deal.value} />}
</Kanban>`,
  },
  examples: [
    {
      id: "add-card",
      title: "Add Card",
      description: "A column footer that adds a card to that column.",
    },
  ],
  keyboard: [
    { keys: "Space or Enter", action: "Lift or drop the focused card" },
    { keys: "↑ ↓", action: "Move the lifted card within its column" },
    { keys: "← →", action: "Move the lifted card to the previous or next column" },
    { keys: "Esc", action: "Cancel the move (also while dragging with a pointer)" },
  ],
  api: [
    {
      name: "Kanban",
      props: [
        { name: "columns", type: "KanbanColumnDef[]", description: "Columns in order: id, title, optional label, icon and limit.", required: true },
        { name: "items", type: "T[]", description: "Cards, each with an id and the id of its column. Order within a column follows array order." },
        { name: "defaultItems", type: "T[]" },
        { name: "onItemsChange", type: "(items: T[]) => void", description: "The whole list in its new order, once a card is dropped somewhere new." },
        { name: "onMove", type: "(move: KanbanMove<T>) => void", description: "The single move: the card, its old and new column and its index there." },
        { name: "getItemLabel", type: "(item: T) => string", description: "A readable name per card, for announcements.", required: true },
        { name: "children", type: "(item: T) => JSX.Element", description: "A card's content. The board draws the card around it.", required: true },
        { name: "columnFooter", type: "(column: KanbanColumnDef) => JSX.Element", description: "Content under a column's cards, such as an Add card button." },
        { name: "label", type: "string", default: '"Board"', description: "Accessible name of the board." },
        { name: "disabled", type: "boolean" },
      ],
      dataAttributes: [
        { name: "data-over", description: "A dragged card is over this column." },
        { name: "data-blocked", description: "A dragged card is over this full column." },
        { name: "data-placeholder", description: "The slot the dragged card will drop into." },
        { name: "data-lifted", description: "The card is lifted from the keyboard." },
      ],
    },
    {
      name: "KanbanCardBody",
      props: [
        { name: "title", type: "JSX.Element", required: true },
        { name: "description", type: "JSX.Element" },
        { name: "meta", type: "JSX.Element", description: "Shown at the end of the bottom line, such as a date or amount." },
        { name: "footer", type: "JSX.Element", description: "Tags or avatars at the start of the bottom line." },
      ],
    },
  ],
} satisfies ComponentDoc;
