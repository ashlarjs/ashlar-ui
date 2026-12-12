import { LocaleProvider } from "@ashlar-ui/ui/components/locale-provider";
import { LocaleSwitcher, type LocaleOption } from "@ashlar-ui/ui/components/locale-switcher";
import type { Locale } from "@/lib/i18n";

/** The header's language menu, labelled in the page's own language. */
export default function LanguageMenu(props: { value: Locale; locales: LocaleOption[] }) {
  return (
    <LocaleProvider
      locale={props.value === "ja" ? "ja" : props.value === "zh-hant" ? "zh-CN" : "en"}
      labels={props.value === "zh-hant" ? { language: "語言", languageCurrent: (l: string) => `語言：${l}` } : undefined}
    >
      <LocaleSwitcher value={props.value} locales={props.locales} size="icon" />
    </LocaleProvider>
  );
}
