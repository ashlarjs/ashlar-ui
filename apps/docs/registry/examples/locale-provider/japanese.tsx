import { createSignal } from "solid-js"
import { LocaleProvider } from "@ashlar-ui/ui/components/locale-provider"
import { Pagination } from "@ashlar-ui/ui/components/pagination"

export default function LocaleProviderJapanese() {
  const [page, setPage] = createSignal(2)
  // "ja-JP" has no set of its own, so it falls back to the language: "ja".
  return (
    <LocaleProvider locale="ja-JP">
      <Pagination page={page()} pageCount={9} onPageChange={setPage} compact />
    </LocaleProvider>
  );
}
