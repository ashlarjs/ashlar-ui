import { For, Loading } from "solid-js";
import { Button } from "@ashlar-ui/ui/components/button";
import { type AsyncPage, createAsyncPages } from "@ashlar-ui/ui/components/table-async";

const NAMES = ["Ava", "Kenji", "Lena", "Mateo", "Priya", "Noah", "Yuki", "Omar", "Chloe", "Ravi", "Sofia", "Wei"];

async function loadPage(page: number): Promise<AsyncPage<string>> {
  await new Promise((r) => setTimeout(r, 500));
  return { rows: NAMES.slice(page * 4, page * 4 + 4), hasMore: page < 2 };
}

export default function TableAsyncCreateAsyncPages() {
  const list = createAsyncPages(loadPage);
  return (
    <div class="flex w-64 flex-col gap-3 rounded-xl bg-card p-4 shadow-raised">
      <Loading fallback={<p class="text-ui text-muted-foreground">Loading…</p>}>
        <ul data-pending={list.refreshing() ? "" : undefined} class="flex flex-col gap-1 text-ui transition-opacity duration-calm data-pending:opacity-55">
          <For each={list.rows()}>{(name) => <li>{name}</li>}</For>
        </ul>
        <p class="text-ui-xs text-muted-foreground tabular-nums">
          {list.pages()} pages · {list.status()}
        </p>
        <div class="flex gap-2">
          <Button size="sm" variant="secondary" onClick={list.loadMore} disabled={list.status() !== "idle"}>
            {list.loadingMore() ? "Loading…" : "Load more"}
          </Button>
          <Button size="sm" variant="ghost" onClick={list.reload} disabled={list.refreshing()}>
            Reload
          </Button>
        </div>
      </Loading>
    </div>
  );
}
