import type { JSX } from "@solidjs/web";
import { LocaleProvider } from "@ashlar-ui/ui/components/locale-provider";
import { htmlLang, UI_MESSAGES, useSiteLocale } from "@/lib/i18n";

/**
 * Gives every ui component on the page the page's language: their built-in words
 * (pagination, close buttons, the language menu, the outline) and their dates and numbers.
 * The site's own words come from useT(); both read the same URL locale.
 */
export function SiteLocale(props: { children: JSX.Element }) {
  const locale = useSiteLocale();
  return (
    <LocaleProvider locale={htmlLang(locale())} messages={UI_MESSAGES[locale()]}>
      {props.children}
    </LocaleProvider>
  );
}
