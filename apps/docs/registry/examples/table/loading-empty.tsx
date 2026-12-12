import { createSignal } from "solid-js";
import { Button } from "@ashlar-ui/ui/components/button";
import { Table, type TableColumn } from "@ashlar-ui/ui/components/table";

type Order = { id: string; item: string; qty: number };

const columns: TableColumn<Order>[] = [
  { key: "id", header: "Order", width: 120 },
  { key: "item", header: "Item", width: 220, grow: true },
  { key: "qty", header: "Qty", width: 80, align: "right" },
];

export default function TableLoadingEmpty() {
  const [state, setState] = createSignal<"loading" | "empty">("loading");
  return (
    <div class="flex w-[min(36rem,calc(100vw-4rem))] flex-col gap-3">
      <div class="flex gap-2">
        <Button size="xs" variant={state() === "loading" ? "secondary" : "ghost"} aria-pressed={state() === "loading" ? "true" : "false"} onClick={() => setState("loading")}>
          Loading
        </Button>
        <Button size="xs" variant={state() === "empty" ? "secondary" : "ghost"} aria-pressed={state() === "empty" ? "true" : "false"} onClick={() => setState("empty")}>
          Empty
        </Button>
      </div>
      <Table
        aria-label="Orders"
        data={[]}
        columns={columns}
        loading={state() === "loading"}
        skeletonRows={4}
        height={240}
        emptyState={
          <div class="flex flex-col items-center gap-1 text-center">
            <p class="text-ui font-medium text-foreground">No orders yet</p>
            <p class="text-ui-xs text-muted-foreground">New orders will show up here.</p>
          </div>
        }
      />
    </div>
  );
}
