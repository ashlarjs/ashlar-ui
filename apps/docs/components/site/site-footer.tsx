import { createMemo, For } from "solid-js";
import { ArrowUpRightIcon } from "@ashlar-ui/ui/icons";
import { AshlarMark } from "./logo";
import { localize, translatorFor, useSiteLocale, type Locale } from "../../lib/i18n";
import { CHANGELOG_HREF, COMPONENTS_HREF, REPO_URL } from "../../lib/pages";

type FooterLink = { label: string; href: string; external?: boolean };

/** The link columns in a language; site paths keep the page's language prefix. */
const columnsIn = (locale: Locale): { title: string; links: FooterLink[] }[] => {
  const t = translatorFor(locale);
  const withBase = (path: string) => localize(path, locale);
  return [
  {
    title: "Product",
    links: [
      { label: t("docs"), href: withBase("/docs") },
      { label: t("components"), href: withBase(COMPONENTS_HREF) },
      { label: "Blocks", href: withBase("/docs/components#blocks") },
      { label: "Icons", href: withBase("/icons") },
      { label: "AshlarUI Pro", href: withBase("/docs/pro") },
    ],
  },
  {
    title: "Resources",
    links: [
      { label: "Installation", href: withBase("/docs/installation") },
      { label: "Theming", href: withBase("/docs/theming") },
      { label: "Using with AI", href: withBase("/docs/using-with-ai") },
      { label: t("changelog"), href: withBase(CHANGELOG_HREF) },
      { label: t("blog"), href: withBase("/blog") },
      { label: "Showcase", href: withBase("/showcase") },
    ],
  },
  {
    title: "Community",
    links: [
      { label: "GitHub", href: REPO_URL, external: true },
      { label: "Quartzdocs", href: "https://github.com/ashlarjs/quartzdocs", external: true },
    ],
  },
  {
    title: "Legal",
    links: [
      { label: "Privacy", href: withBase("/privacy") },
      { label: "Terms", href: withBase("/terms") },
      { label: "MIT License", href: `${REPO_URL}/blob/dev/LICENSE`, external: true },
    ],
  },
  ];
};

/** Site footer: the brand, four link columns, then the copyright line. */
export function SiteFooter() {
  const year = new Date().getFullYear();
  const locale = useSiteLocale();
  const columns = createMemo(() => columnsIn(locale()));
  return (
    <footer class="border-t border-border/70">
      <div class="mx-auto max-w-7xl px-5 pt-14 pb-8 sm:px-8 lg:px-12">
        <div class="grid grid-cols-2 gap-x-6 gap-y-10 md:grid-cols-[minmax(0,1.4fr)_repeat(4,minmax(0,1fr))]">
          <div class="col-span-2 flex flex-col gap-3 md:col-span-1">
            <a
              href={localize("/", locale())}
              class="flex w-fit items-center gap-2 rounded-lg text-[15px] font-semibold tracking-[-0.02em] text-foreground outline-none transition-opacity hover:opacity-70 focus-key:focus-underline"
            >
              <AshlarMark size={18} /> AshlarUI
            </a>
            <p class="max-w-64 text-ui-sm leading-relaxed text-muted-foreground">
              Dense, calm, accessible components for SolidJS 2.
            </p>
          </div>
          <For each={columns()}>
            {(col) => (
              <nav aria-label={col.title} class="flex flex-col gap-3">
                <span class="text-ui-sm font-medium text-foreground">{col.title}</span>
                <ul class="flex flex-col gap-2">
                  <For each={col.links}>
                    {(link) => (
                      <li>
                        <a
                          href={link.href}
                          {...(link.external ? { target: "_blank", rel: "noreferrer" } : {})}
                          class="group inline-flex items-center gap-1 rounded-sm text-ui-sm text-muted-foreground outline-none transition-colors hover:text-foreground focus-key:focus-underline"
                        >
                          {link.label}
                          {link.external && (
                            <ArrowUpRightIcon class="size-3 opacity-60 transition-opacity group-hover:opacity-100" />
                          )}
                        </a>
                      </li>
                    )}
                  </For>
                </ul>
              </nav>
            )}
          </For>
        </div>
        <div class="mt-12 flex flex-wrap items-center justify-between gap-x-6 gap-y-2 border-t border-border/70 pt-6 text-ui-xs text-muted-foreground">
          <span>© {year} AshlarUI. {translatorFor(locale())("licensed")}</span>
          <span>Built with SolidJS 2 and Quartzdocs.</span>
        </div>
      </div>
    </footer>
  );
}
