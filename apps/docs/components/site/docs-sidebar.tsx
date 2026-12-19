import { useLocation } from "@solidjs/router";
import type { JSX } from "@solidjs/web";
import { createMemo, type Component } from "solid-js";
import { GROUP_ICONS, sidebarGroups } from "quartzdocs";
import { FolderIcon } from "@ashlar-ui/ui/icons";
import { Demo } from "@/components/docs/demo";
import { demoLoader } from "@/components/docs/demos";
import proItems from "@/content/pro-items.json";
import { getItem } from "@/lib/docs";
import { groupLabel, localize, translatorFor, unlocalize, useSiteLocale, type Locale } from "@/lib/i18n";

/*
 * The docs sidebar from AshlarUI Pro's SidebarIndex (D-012): the docs groups as its sections, a
 * Pro badge on Pro items, and a hover preview of each component's demo. It comes from the Pro
 * checkout through @ashlarui-pro; without it `ProSidebar` is undefined and the docs keep
 * Quartzdocs' own sidebar.
 */

type SidebarPage = {
  title: string;
  href: string;
  end?: () => JSX.Element;
  description?: string;
  previews?: readonly { title: string; render: () => JSX.Element }[];
};
type SidebarSection = { id: string; title: string; icon?: () => JSX.Element; links: readonly SidebarPage[] };
type SidebarIndexProps = { sections: readonly SidebarSection[]; current?: string; class?: string };

const modules = import.meta.glob<{ SidebarIndex: Component<SidebarIndexProps> }>(
  "@ashlarui-pro/src/components/sidebar-index.tsx",
  { eager: true },
);
const SidebarIndex = Object.values(modules)[0]?.SidebarIndex;

const PRO = new Set(proItems.map((i) => `/docs/${i.name}`));
const ProBadge = () => (
  <span class="ms-auto shrink-0 rounded-full px-1.5 text-[10px] leading-4 font-medium text-muted-foreground shadow-[inset_0_0_0_1px_var(--border-strong)]">
    Pro
  </span>
);

/** The sections in a language: group names translated, links under the language's prefix. */
const sectionCache = new Map<Locale, SidebarSection[]>();
const sectionsIn = (locale: Locale): SidebarSection[] => {
  let value = sectionCache.get(locale);
  if (!value) sectionCache.set(locale, (value = makeSections(locale)));
  return value;
};

const makeSections = (locale: Locale): SidebarSection[] => sidebarGroups().map((group) => {
  const Icon = GROUP_ICONS[group.icon as keyof typeof GROUP_ICONS] ?? FolderIcon;
  return {
    id: group.title,
    title: groupLabel(translatorFor(locale), group.title),
    icon: () => <Icon class="size-4 text-muted-foreground" />,
    links: group.pages.map((page) => {
      const name = page.url.replace(/^\/docs\//, "");
      const load = demoLoader(name);
      return {
        title: page.title,
        href: localize(page.url, locale),
        end: PRO.has(page.url) ? ProBadge : undefined,
        // The registry's one-line summary under the preview. It is English only.
        description: locale === "en" ? getItem(name)?.description : undefined,
        // The demo, scaled down into the preview's 20rem × 11rem stage.
        previews: load
          ? [{ title: page.title, render: () => <div class="scale-[0.8]"><Demo id={name} load={load} /></div> }]
          : undefined,
      };
    }),
  };
});

/** The Pro sidebar, or undefined when the build has no Pro checkout. */
export const ProSidebar = SidebarIndex
  ? () => {
      const location = useLocation();
      const locale = useSiteLocale();
      const sections = createMemo(() => sectionsIn(locale()));
      return (
        <SidebarIndex
          sections={sections()}
          current={localize(unlocalize(location.pathname).replace(/(.)\/+$/, "$1"), locale())}
          class="h-full min-h-0 w-full pt-1"
        />
      );
    }
  : undefined;
