import { createSignal } from "solid-js"
import { LocaleProvider } from "@ashlar-ui/ui/components/locale-provider"
import { Pagination } from "@ashlar-ui/ui/components/pagination"
import { PasswordInput } from "@ashlar-ui/ui/components/password-input"

export default function LocaleProviderOverrides() {
  const [page, setPage] = createSignal(3)
  return (
    <div class="flex flex-col items-start gap-4">
      {/* A nested provider changes only the keys you pass, for everything inside it. */}
      <LocaleProvider messages={{ pagination: { pageOf: (n, count) => `${n} / ${count}` } }}>
        <Pagination page={page()} pageCount={9} onPageChange={setPage} compact />
      </LocaleProvider>
      {/* Components with a `labels` prop take the same keys for one instance; it wins over the provider. */}
      <PasswordInput aria-label="Passphrase" labels={{ show: "Reveal passphrase" }} />
    </div>
  );
}
