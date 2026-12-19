// Every page under src/routes/docs renders inside the docs layout. With the Pro checkout, the
// sidebar is AshlarUI Pro's SidebarIndex and Option/Alt+Click opens links in Pro's Glance; without
// it, Quartzdocs' own sidebar renders directly.
import type { ParentProps } from "solid-js";
import { DocsLayout, docsJa, docsZhHant, type DocsLabels, type DocsLabelsLocale } from "quartzdocs";
import { fill, groupLabel, type Locale, UI_MESSAGES, useSiteLocale, useT } from "@/lib/i18n";
import { ProGlance } from "@/components/site/docs-glance";
import { ProSidebar } from "@/components/site/docs-sidebar";

// Quartzdocs' own words (search, "Copy page", sidebar filter, anchors…): its built-in set for the
// locale, with the site's wording on top where the site already has the word.
const DOCS_LABELS: Record<Locale, DocsLabelsLocale | undefined> = { en: undefined, "zh-hant": docsZhHant, ja: docsJa };

export default function Docs(props: ParentProps) {
  const t = useT();
  const locale = useSiteLocale();
  return (
    <ProGlance>
      <DocsLayout
        sidebar={ProSidebar ? <ProSidebar /> : undefined}
        labels={{
          ...DOCS_LABELS[locale()],
          onThisPage: t("onThisPage"),
          previous: t("previous"),
          next: t("next"),
          breadcrumb: t("breadcrumb"),
          copyPage: t("copyPage"),
          copied: t("copied"),
          morePageActions: t("morePageActions"),
          viewMarkdown: t("viewMarkdown"),
          openIn: (name) => fill(t("openIn"), { name }),
          searchDocs: t("searchDocs"),
          sections: t("searchSections"),
          openNavigation: t("openNav"),
          closeNavigation: t("closeNav"),
          theme: t("theme"),
          accent: t("accent"),
          light: t("light"),
          dark: t("dark"),
          system: t("system"),
          filterNavigation: t("filterPages"),
          group: (title) => groupLabel(t, title),
        } satisfies Partial<DocsLabels>}
        // Quartzdocs bundles its own copy of the ui components, so its breadcrumb, outline and
        // search take their words here rather than from the root SiteLocale.
        messages={UI_MESSAGES[locale()]}
      >
        {props.children}
      </DocsLayout>
    </ProGlance>
  );
}
