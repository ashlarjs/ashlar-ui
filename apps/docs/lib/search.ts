import type { SearchEntry } from "@/components/site/search";
import { getGroups } from "./docs";
import { guides, outline } from "./guides";
import { withBase } from "./url";

/** Everything ⌘K can find: guides, their h2/h3 sections, and components. Built at build time. */
export function searchIndex(): SearchEntry[] {
  const out: SearchEntry[] = [];
  for (const g of guides) {
    out.push({ group: "Getting started", kind: "page", title: g.frontmatter.title, href: withBase(g.href), description: g.frontmatter.description, keywords: g.frontmatter.keywords });
  }
  out.push({ group: "Getting started", kind: "page", title: "Components overview", href: withBase("/docs/components/"), keywords: "all gallery list" });
  out.push({ group: "Getting started", kind: "page", title: "Icons", href: withBase("/icons/"), keywords: "svg prism outline 圖示 アイコン" });
  for (const grp of getGroups()) {
    for (const i of grp.items) {
      out.push({ group: grp.category, kind: "component", title: i.title, href: withBase(`/docs/${i.name}/`), description: i.description, keywords: i.name });
    }
  }
  for (const g of guides) {
    for (const h of outline(g)) {
      out.push({ group: "Sections", kind: "heading", title: h.text, href: withBase(`${g.href}#${h.slug}`), parent: g.frontmatter.title });
    }
  }
  return out;
}
