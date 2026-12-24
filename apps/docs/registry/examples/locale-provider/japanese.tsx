import { createSignal } from "solid-js"
import { Calendar } from "@ashlar-ui/ui/components/calendar"
import { LocaleProvider } from "@ashlar-ui/ui/components/locale-provider"
import { ja } from "@ashlar-ui/ui/components/locales/ja"

export default function LocaleProviderJapanese() {
  const [value, setValue] = createSignal<Date | null>(new Date(2026, 9, 14))
  // `messages` gives the words; `locale` gives Intl the month and weekday names.
  return (
    <LocaleProvider locale="ja-JP" messages={ja}>
      <Calendar value={value()} onChange={setValue} />
    </LocaleProvider>
  );
}
