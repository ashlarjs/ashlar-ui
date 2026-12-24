import { LocaleProvider, useFormatLocale, useI18n } from "@ashlar-ui/ui/components/locale-provider"
import { ja } from "@ashlar-ui/ui/components/locales/ja"

function SaveBar(props: { count: number }) {
  // Your own components read the same locale, direction and words.
  const i18n = useI18n()
  // useFormatLocale is the provider's locale, or the browser's once hydrated: safe for Intl.
  const locale = useFormatLocale()
  const when = () => new Intl.DateTimeFormat(locale(), { dateStyle: "medium" }).format(new Date(2026, 9, 14))
  return (
    <p class="text-ui" dir={i18n.dir()}>
      {i18n.t("pagination.results")}: {props.count.toLocaleString(locale())} · {when()}
    </p>
  )
}

export default function LocaleProviderOwnComponent() {
  return (
    <div class="flex flex-col gap-2">
      <SaveBar count={1248} />
      <LocaleProvider locale="ja" messages={ja}>
        <SaveBar count={1248} />
      </LocaleProvider>
    </div>
  )
}
