import { createMemo, createSignal, Loading } from "solid-js"
import { LocaleProvider, type UiMessagesInput } from "@ashlar-ui/ui/components/locale-provider"
import { PaginationSummary } from "@ashlar-ui/ui/components/pagination"
import { SegmentedControl } from "@ashlar-ui/ui/components/segmented-control"

// Each language is its own chunk, fetched the first time it is picked.
const LOADERS: Record<string, () => Promise<UiMessagesInput | undefined>> = {
  en: async () => undefined,
  ja: () => import("@ashlar-ui/ui/components/locales/ja").then((m) => m.ja),
  "zh-Hans": () => import("@ashlar-ui/ui/components/locales/zh-hans").then((m) => m.zhHans),
}

export default function LocaleProviderLazy() {
  const [locale, setLocale] = createSignal("ja")
  const messages = createMemo(() => LOADERS[locale()]!())
  return (
    <div class="flex flex-col items-start gap-4">
      <SegmentedControl
        ariaLabel="Language"
        value={locale()}
        onChange={setLocale}
        options={[
          { value: "en", label: "English" },
          { value: "ja", label: "日本語" },
          { value: "zh-Hans", label: "简体中文" },
        ]}
      />
      <Loading fallback={<span class="text-ui text-muted-foreground">…</span>}>
        <LocaleProvider locale={locale()} messages={messages()}>
          <PaginationSummary page={2} pageSize={20} total={248} />
        </LocaleProvider>
      </Loading>
    </div>
  );
}
