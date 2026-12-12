import { createSignal } from "solid-js"
import { Pagination } from "@ashlar-ui/ui/components/pagination"

export default function PaginationAutoCompact() {
  const [page, setPage] = createSignal(37)
  return (
    <div class="w-full max-w-md resize-x overflow-hidden rounded-lg p-2 shadow-[inset_0_0_0_1px_var(--border)]">
      <Pagination compact="auto" page={page()} pageCount={1284} onPageChange={setPage} />
    </div>
  );
}
