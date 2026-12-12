import { createSignal, For } from "solid-js"
import { Pagination } from "@ashlar-ui/ui/components/pagination"

export default function PaginationSizes() {
  const [page, setPage] = createSignal(4)
  return (
    <div class="flex min-w-0 max-w-full flex-col items-center gap-3">
      <For each={["sm", "default", "lg"] as const}>
        {(size) => <Pagination size={size} page={page()} pageCount={12} onPageChange={setPage} />}
      </For>
    </div>
  );
}
