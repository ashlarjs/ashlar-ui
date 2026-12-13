import registry from "../../../packages/registry/registry.json";
import proItems from "../content/pro-items.json";
import { guides } from "./guides";

/** Category order in the sidebar and the components gallery. */
export const CATEGORIES = [
  "Foundations",
  "Forms",
  "Overlays",
  "Display",
  "Navigation",
  "Text",
  "Motion",
  "Effects",
  "Data",
  "Charts",
  "Agents",
  "Blocks",
  "Templates",
] as const;

export type RegistryItem = {
  name: string;
  type: string;
  title: string;
  description?: string;
  dependencies?: string[];
  registryDependencies?: string[];
  files: { path: string; type: string; target?: string }[];
  meta?: { category?: string; /** A paid AshlarUI Pro item. */ pro?: boolean };
};

/**
 * Free items from the registry, plus the Pro items listed by name in content/pro-items.json.
 * Pro items carry no files here: their source lives in the private Pro checkout, and their pages show
 * a live demo only when that checkout is present at build time.
 */
const items: RegistryItem[] = [...(registry.items as RegistryItem[]), ...(proItems as Omit<RegistryItem, "files">[]).map((i) => ({ ...i, files: [] }))];

const isPage = (i: RegistryItem) => i.type === "registry:ui" || i.type === "registry:block";

/** Items that get their own docs page: components and blocks, not libs or the theme. */
export function getItems(): RegistryItem[] {
  return items.filter(isPage);
}

/**
 * The one component count the site shows (home, header, sidebar, catalogue): the components and
 * blocks in the registry index, packages/registry/registry.json. These are the free items anyone
 * can install. Pro previews from content/pro-items.json are not in the index and are not counted.
 */
export const COMPONENT_COUNT = (registry.items as RegistryItem[]).filter(isPage).length;

export function getItem(name: string): RegistryItem | undefined {
  return items.find((i) => i.name === name);
}

export function getGroups() {
  const all = getItems();
  const categoryOf = (i: RegistryItem) => i.meta?.category ?? "Display";
  // A category missing from CATEGORIES still gets a group, after the listed ones,
  // so a new category never hides its items from the sidebar.
  const known = new Set<string>(CATEGORIES);
  const extra = [...new Set(all.map(categoryOf).filter((c) => !known.has(c)))];
  return [...CATEGORIES, ...extra]
    .map((category) => ({ category, items: all.filter((i) => categoryOf(i) === category) }))
    .filter((g) => g.items.length > 0);
}

export type NavLink = { href: string; title: string; section: string };

/** Every docs page in sidebar order, for prev/next links. */
export function allPages(): NavLink[] {
  return [
    ...guides.filter((g) => g.slug !== "changelog").map((g) => ({ href: g.href, title: g.frontmatter.title, section: "Getting started" })),
    ...getGroups().flatMap((g) => g.items.map((i) => ({ href: `/docs/${i.name}/`, title: i.title, section: g.category }))),
  ];
}

export function docNav(href: string): { prev?: NavLink; next?: NavLink } {
  const pages = allPages();
  const i = pages.findIndex((p) => p.href === href);
  return { prev: i > 0 ? pages[i - 1] : undefined, next: i >= 0 ? pages[i + 1] : undefined };
}

/** The shadcn CLI command that installs an item from the hosted registry. */
export function addCommand(name: string, site: string) {
  return `pnpm dlx shadcn@latest add ${site}/r/${name}.json`;
}
