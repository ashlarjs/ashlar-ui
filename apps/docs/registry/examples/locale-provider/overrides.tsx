import { createSignal } from "solid-js"
import { LocaleProvider } from "@ashlar-ui/ui/components/locale-provider"
import { Pagination } from "@ashlar-ui/ui/components/pagination"

export default function LocaleProviderOverrides() {
  const [page, setPage] = createSignal(3)
  return (
    <LocaleProvider labels={{ pageOf: (n, count) => `${n} / ${count}` }}>
      <Pagination page={page()} pageCount={9} onPageChange={setPage} compact />
    </LocaleProvider>
  );
}
