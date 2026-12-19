// Every page under src/routes/docs renders inside the docs layout. With the Pro checkout, the
// sidebar is AshlarUI Pro's SidebarIndex and Option/Alt+Click opens links in Pro's Glance; without
// it, Quartzdocs' own sidebar renders directly.
import type { ParentProps } from "solid-js";
import { DocsLayout } from "quartzdocs";
import { groupLabel, UI_MESSAGES, useSiteLocale, useT } from "@/lib/i18n";
import { ProGlance } from "@/components/site/docs-glance";
import { ProSidebar } from "@/components/site/docs-sidebar";

export default function Docs(props: ParentProps) {
  const t = useT();
  const locale = useSiteLocale();
  return (
    <ProGlance>
      <DocsLayout
        sidebar={ProSidebar ? <ProSidebar /> : undefined}
        labels={{
          onThisPage: t("onThisPage"),
          previous: t("previous"),
          next: t("next"),
          group: (title) => groupLabel(t, title),
        }}
        // Quartzdocs bundles its own copy of the ui components, so its breadcrumb, outline and
        // search take their words here rather than from the root SiteLocale.
        messages={UI_MESSAGES[locale()]}
      >
        {props.children}
      </DocsLayout>
    </ProGlance>
  );
}
