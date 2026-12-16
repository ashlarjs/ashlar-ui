import { Link, Meta } from "@solidjs/meta";
import { useLocation } from "@solidjs/router";
import { For, Show } from "solid-js";
import { alternates, ENGLISH_ONLY, unlocalize, useSiteLocale } from "@/lib/i18n";
import { SITE } from "@/lib/site";

/**
 * `<link rel="alternate" hreflang>` for the page in each language it exists in, plus x-default
 * (English). English-only pages (the blog, the showcase) list English alone. AshlarJS still
 * prerenders those under /zh-hant/ and /ja/; nothing links there, and those copies point search
 * engines at the English page.
 */
export function LocaleAlternates() {
  const location = useLocation();
  const locale = useSiteLocale();
  const langs = () => alternates(new URL(location.pathname, "http://x"));
  const englishOnlyCopy = () => locale() !== "en" && ENGLISH_ONLY.test(unlocalize(location.pathname));
  return (
    <>
      <For each={langs()}>
        {(l) => <Link key={`hreflang:${l.code}`} rel="alternate" hreflang={l.lang} href={SITE + l.href} />}
      </For>
      <Link key="hreflang:x-default" rel="alternate" hreflang="x-default" href={SITE + (langs()[0]?.href ?? "/")} />
      <Show when={englishOnlyCopy()}>
        <Link rel="canonical" href={SITE + unlocalize(location.pathname)} />
        <Meta name="robots" content="noindex" />
      </Show>
    </>
  );
}
