import { createSignal } from "solid-js"
import { Pagination, PaginationPageSize, PaginationSummary } from "@ashlar-ui/ui/components/pagination"

export default function PaginationDemo() {
  const [page, setPage] = createSignal(4)
  const [size, setSize] = createSignal(20)
  const total = 248
  return (
    <div class="flex w-full max-w-2xl flex-wrap items-center justify-between gap-4">
      <PaginationSummary page={page()} pageSize={size()} total={total} noun="customers" />
      <div class="flex min-w-0 flex-wrap items-center gap-4">
        <PaginationPageSize
          value={size()}
          onChange={(s) => {
            setSize(s)
            setPage(1)
          }}
        />
        <Pagination page={page()} pageCount={Math.ceil(total / size())} onPageChange={setPage} />
      </div>
    </div>
  );
}
