import { createSignal } from "solid-js";
import { Kanban, KanbanCardBody, type KanbanColumnDef } from "@ashlar-ui/ui/components/kanban";
import { PlusIcon } from "@ashlar-ui/ui/icons";

type Card = { id: string; column: string; title: string };

const columns: KanbanColumnDef[] = [
  { id: "ideas", title: "Ideas" },
  { id: "next", title: "Next" },
  { id: "shipped", title: "Shipped" },
];

export default function KanbanAddCard() {
  const [cards, setCards] = createSignal<Card[]>([
    { id: "a", column: "ideas", title: "Saved filters" },
    { id: "b", column: "next", title: "Keyboard shortcuts sheet" },
    { id: "c", column: "shipped", title: "Bulk archive" },
  ]);
  let n = 0;
  const add = (column: string) => setCards((list) => [...list, { id: `new-${++n}`, column, title: `Untitled card ${n}` }]);
  return (
    <Kanban
      label="Product ideas"
      columns={columns}
      items={cards()}
      onItemsChange={setCards}
      getItemLabel={(c) => c.title}
      class="h-80 w-full"
      columnFooter={(column) => (
        <button
          type="button"
          onClick={() => add(column.id)}
          class="flex h-8 w-full cursor-pointer items-center gap-1.5 rounded-lg px-2 text-ui-sm text-muted-foreground outline-none hover:bg-card hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
        >
          <PlusIcon class="size-3.5" />
          Add card
        </button>
      )}
    >
      {(card) => <KanbanCardBody title={card.title} />}
    </Kanban>
  );
}
