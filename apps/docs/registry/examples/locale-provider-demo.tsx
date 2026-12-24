import { createSignal } from "solid-js"
import { BreadcrumbTrail } from "@ashlar-ui/ui/components/breadcrumb"
import { LocaleProvider } from "@ashlar-ui/ui/components/locale-provider"
import { ja } from "@ashlar-ui/ui/components/locales/ja"
import { zhHant } from "@ashlar-ui/ui/components/locales/zh-hant"
import { Pagination, PaginationSummary } from "@ashlar-ui/ui/components/pagination"
import { SegmentedControl } from "@ashlar-ui/ui/components/segmented-control"

const MESSAGES = { en: undefined, "zh-Hant": zhHant, ja }

export default function LocaleProviderDemo() {
  const [locale, setLocale] = createSignal<keyof typeof MESSAGES>("zh-Hant")
  const [page, setPage] = createSignal(2)
  return (
    <div class="flex w-full max-w-md flex-col items-start gap-5">
      <SegmentedControl
        ariaLabel="Language"
        value={locale()}
        onChange={setLocale}
        options={[
          { value: "en", label: "English" },
          { value: "zh-Hant", label: "繁體中文" },
          { value: "ja", label: "日本語" },
        ]}
      />
      <LocaleProvider locale={locale()} messages={MESSAGES[locale()]}>
        <div class="flex w-full flex-col items-start gap-4">
          <BreadcrumbTrail maxItems={3} items={[{ label: "Drive", href: "#" }, { label: "2026", href: "#" }, { label: "Receipts", href: "#" }, { label: "October.pdf" }]} />
          <PaginationSummary page={page()} pageSize={20} total={248} />
          <Pagination page={page()} pageCount={13} onPageChange={setPage} compact />
        </div>
      </LocaleProvider>
    </div>
  );
}
