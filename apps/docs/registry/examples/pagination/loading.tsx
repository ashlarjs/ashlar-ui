import { createSignal } from "solid-js"
import { Button } from "@ashlar-ui/ui/components/button"
import { Pagination } from "@ashlar-ui/ui/components/pagination"

export default function PaginationLoading() {
  const [page, setPage] = createSignal(3)
  const [loading, setLoading] = createSignal(false)
  const change = (p: number) => {
    setPage(p)
    setLoading(true)
    setTimeout(() => setLoading(false), 900)
  }
  return (
    <div class="flex flex-col items-center gap-3">
      <Pagination disabled={loading()} page={page()} pageCount={10} onPageChange={change} />
      <Button size="sm" variant="secondary" onClick={() => change(page())}>
        Reload page
      </Button>
    </div>
  );
}
