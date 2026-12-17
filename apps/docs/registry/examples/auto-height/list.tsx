import { For, createSignal } from "solid-js";
import { AutoHeight } from "@ashlar-ui/ui/components/auto-height";
import { Button } from "@ashlar-ui/ui/components/button";

const pool = ["Invoice #1042 paid", "New sign-in from Lisbon", "Export finished", "Ana joined the workspace", "Payout sent", "Backup completed"];

export default function AutoHeightList() {
  const [items, setItems] = createSignal(pool.slice(0, 2));
  return (
    <div class="flex w-80 max-w-full flex-col gap-3">
      <div class="flex gap-2">
        <Button size="xs" variant="secondary" disabled={items().length === pool.length} onClick={() => setItems((l) => [...l, pool[l.length]])}>
          Add
        </Button>
        <Button size="xs" variant="secondary" disabled={items().length === 0} onClick={() => setItems((l) => l.slice(0, -1))}>
          Remove
        </Button>
      </div>
      <AutoHeight class="rounded-2xl bg-card shadow-raised" contentClass="p-1.5">
        <ul class="flex flex-col">
          <For each={items()} fallback={<li class="px-3 py-2 text-ui text-muted-foreground">Nothing new.</li>}>
            {(item) => <li class="rounded-lg px-3 py-2 text-ui">{item}</li>}
          </For>
        </ul>
      </AutoHeight>
    </div>
  );
}
