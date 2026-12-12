import { createSignal } from "solid-js"
import { Pagination } from "@ashlar-ui/ui/components/pagination"

export default function PaginationCompact() {
  const [page, setPage] = createSignal(2)
  return <Pagination compact page={page()} pageCount={9} onPageChange={setPage} />
}
