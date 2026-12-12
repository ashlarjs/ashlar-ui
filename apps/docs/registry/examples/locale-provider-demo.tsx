import { createSignal } from "solid-js"
import { BreadcrumbTrail } from "@ashlar-ui/ui/components/breadcrumb"
import { LocaleProvider } from "@ashlar-ui/ui/components/locale-provider"
import { Pagination, PaginationSummary } from "@ashlar-ui/ui/components/pagination"
import { SegmentedControl } from "@ashlar-ui/ui/components/segmented-control"

export default function LocaleProviderDemo() {
  const [locale, setLocale] = createSignal<"en" | "zh-CN" | "ja">("zh-CN")
  const [page, setPage] = createSignal(2)
  return (
    <div class="flex w-full max-w-md flex-col items-start gap-5">
      <SegmentedControl
        ariaLabel="Language"
        value={locale()}
        onChange={setLocale}
        options={[
          { value: "en", label: "English" },
          { value: "zh-CN", label: "中文" },
          { value: "ja", label: "日本語" },
        ]}
      />
      <LocaleProvider locale={locale()}>
        <div class="flex w-full flex-col items-start gap-4">
          <BreadcrumbTrail maxItems={3} items={[{ label: "Drive", href: "#" }, { label: "2026", href: "#" }, { label: "Receipts", href: "#" }, { label: "October.pdf" }]} />
          <PaginationSummary page={page()} pageSize={20} total={248} />
          <Pagination page={page()} pageCount={13} onPageChange={setPage} compact />
        </div>
      </LocaleProvider>
    </div>
  );
}
