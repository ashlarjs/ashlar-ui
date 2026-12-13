import { getGroups } from "./docs";
import { guides } from "./guides";
import { ui, type Locale } from "./i18n";

export type NavLink = { href: string; title: string; isNew?: boolean; isPro?: boolean };

/** Recently added components, marked "New" in the sidebar. Trim as they settle in. */
export const NEW = new Set(["floating-outline", "text-type", "text-rotate", "questionnaire", "preview-link", "pinned-list", "auto-height", "kanban", "event-calendar", "gantt", "highlight", "close-button", "search-field", "tag-group", "file-upload", "agent-log", "glow-border", "chat-message", "chat-composer", "chat-history", "thinking-loader"]);
export type NavCategory = { title: string; links: NavLink[] };

/** Sidebar: "Getting started" guides, then "Components" with one collapsible group per category. */
export function sidebar() {
  return {
    guides: guides.filter((g) => g.slug !== "changelog").map((g) => ({ href: g.href, title: g.frontmatter.title })),
    categories: getGroups().map((g) => ({
      title: g.category,
      links: g.items.map((i) => ({ href: `/docs/${i.name}/`, title: i.title, isNew: NEW.has(i.name), isPro: !!i.meta?.pro })),
    })) as NavCategory[],
  };
}

/** Flat groups for the mobile sheet. */
export function navGroups(locale: Locale = "en") {
  const s = sidebar();
  const t = ui(locale);
  return [
    { title: t.gettingStarted, links: [...s.guides, { href: "/docs/components/", title: t.allComponents }, { href: "/docs/changelog/", title: t.changelog }] },
    ...s.categories.map((c) => ({ ...c, title: t.cat[c.title] ?? c.title })),
  ];
}
