import { useLocale } from "ashlarjs/i18n";
import type { Accessor } from "solid-js";
import { ja, zhHant } from "./i18n-translations";
import { stripBase, withBase } from "./url";

/*
 * Site languages. English lives at the root; the others under their own prefix (/zh-hant/, /ja/).
 * This covers the site's own words: navigation, page chrome and the landing page. Guides and
 * component docs are written in English for now; pages in other languages say so.
 *
 * AshlarJS routes the prefixes (`i18n` in vite.config.ts): /ja/docs/x renders src/routes/docs/x,
 * and every prerendered page is written once per language. Components read the language from the
 * URL with useSiteLocale(), useT() and useLocalize().
 */

export const LOCALES = [
  { code: "en", lang: "en", label: "English", prefix: "" },
  { code: "zh-hant", lang: "zh-Hant", label: "繁體中文", prefix: "/zh-hant" },
  { code: "ja", lang: "ja", label: "日本語", prefix: "/ja" },
] as const;

export type Locale = (typeof LOCALES)[number]["code"];
export const DEFAULT_LOCALE: Locale = "en";
/** The languages with their own URL prefix, for getStaticPaths. */
export const PREFIXED = LOCALES.filter((l) => l.prefix).map((l) => l.code);

const localeOf = (code: string) => LOCALES.find((l) => l.code === code) ?? LOCALES[0];

/** The language of a URL (or pathname), from its first segment. */
export function getLocale(url: URL | string): Locale {
  const path = stripBase(typeof url === "string" ? url : url.pathname);
  const first = path.split("/")[1] ?? "";
  return (LOCALES.find((l) => l.prefix === `/${first}`)?.code ?? DEFAULT_LOCALE) as Locale;
}

/** A root-relative path without its language prefix: "/ja/docs/" → "/docs/". */
export function unlocalize(path: string): string {
  const p = stripBase(path);
  const l = LOCALES.find((x) => x.prefix && (p === `${x.prefix}/` || p.startsWith(`${x.prefix}/`)));
  return l ? p.slice(l.prefix.length) || "/" : p;
}

/** A site path in a language, with the base: ("/docs/", "ja") → "/ja/docs/". Leaves other hrefs alone. */
export function localize(path: string, locale: Locale): string {
  if (!path.startsWith("/") || path.startsWith("//")) return path;
  // Raw files (markdown copies, registry JSON, llms.txt) are the same in every language.
  if (/\.(md|json|txt|xml)$/.test(path.split(/[?#]/)[0]!)) return withBase(path);
  // The blog, the showcase and the account shell are English only.
  if (ENGLISH_ONLY.test(path)) return withBase(path);
  return withBase(`${localeOf(locale).prefix}${path}`);
}

export function htmlLang(locale: Locale): string {
  return localeOf(locale).lang;
}

/** Paths that exist in English only: the blog, the showcase and the account shell. */
export const ENGLISH_ONLY = /^\/(?:blog|showcase|shell)(?:\/|$)/;

/** The same page in every language, for the switcher and hreflang links. */
export function alternates(url: URL) {
  const path = unlocalize(url.pathname);
  if (ENGLISH_ONLY.test(path)) return LOCALES.filter((l) => l.code === "en").map((l) => ({ code: l.code, lang: l.lang, label: l.label, href: localize(path, l.code) }));
  return LOCALES.map((l) => ({ code: l.code, lang: l.lang, label: l.label, href: localize(path, l.code) }));
}

const en = {
  // Header and navigation
  docs: "Docs",
  components: "Components",
  icons: "Icons",
  iconLibrary: { search: "Search icons", outline: "Outline", svg: "Copy SVG", solid: "Copy Solid code", failed: "Copy failed. Try again.", clear: "Clear search", accent: "Use the current accent", original: "Use original colours" },
  blog: "Blog",
  searchDocs: "Search docs",
  searchPlaceholder: "Search docs and components…",
  searchSections: "Sections",
  searchEmpty: "No results",
  filterNav: "Filter pages",
  searchNavigate: "to move",
  searchOpen: "to open",
  searchClose: "to close",
  github: "GitHub repository",
  signIn: "Sign in",
  account: "Account",
  accent: "Accent",
  paletteLabel: "Palette",
  palette: { custom: "Custom colour", apply: "Apply", area: "Saturation and brightness", hue: "Hue", hex: "Hex colour", contrast: "Text contrast" },
  theme: "Theme",
  light: "Light",
  dark: "Dark",
  system: "System",
  language: "Language",
  openNav: "Open navigation",
  closeNav: "Close navigation",
  gettingStarted: "Getting started",
  overview: "Overview",
  allComponents: "All components",
  proCard: "Templates and components built on the free library.",
  changelog: "Changelog",
  newBadge: "New",
  proBadge: "Pro",
  getPro: "Get Pro",
  proCode: "The source of this Pro item comes with AshlarUI Pro, which is not on sale yet.",
  proSignIn: "Bought AshlarUI Pro? Sign in to see the code.",
  // Page chrome
  onThisPage: "On this page",
  copyPage: "Copy page",
  copied: "Copied",
  morePageActions: "More page actions",
  viewMarkdown: "View as Markdown",
  openIn: "Open in {0}",
  previous: "Previous",
  next: "Next",
  pagination: "Pagination",
  breadcrumb: "Breadcrumb",
  untranslated: "This page has not been translated yet, so it is shown in English.",
  // Component pages
  whenToUse: "When to use",
  whenNotToUse: "When not to use",
  examples: "Examples",
  api: "API reference",
  prop: "Prop",
  type: "Type",
  default: "Default",
  description: "Description",
  extends: "extends",
  accessibility: "Accessibility",
  rtl: "Right-to-left",
  rtlNote: "The same demo inside `dir=\"rtl\"`. Layout, arrow keys and icons mirror.",
  keys: "Keys",
  action: "Action",
  notes: "Notes",
  install: "Install",
  usage: "Usage",
  code: "Code",
  composition: "Composition",
  alsoInstalls: "Also installs",
  preview: "Preview",
  copyExample: "Copy example",
  expandCode: "Show full code",
  collapseCode: "Collapse code",
  jumpSection: "Jump to section",
  filterPages: "Filter navigation",
  noPages: "No matching pages",
  tooltipPlacement: "Placement",
  tooltipTop: "Top",
  tooltipRight: "Right",
  tooltipBottom: "Bottom",
  tooltipLeft: "Left",
  tooltipDelay: "Delay",
  view: "View",
  viewport: "Viewport",
  fit: "Fit",
  desktop: "Desktop",
  tablet: "Tablet",
  mobile: "Mobile",
  backToComponents: "Back to components",
  example: "Example",
  defaultExample: "Default",
  share: "Share",
  linkCopied: "Link copied",
  copyInstall: "Copy install",
  componentsLede: "{0} free components and blocks, plus Pro previews. Open one for its examples, install command and API.",
  categories: "Categories",
  filterAll: "All",
  menuAll: "All components",
  menuSummary: "{0} components in {1}, each a live preview",
  menuSummaryOne: "1 component in {1}, with a live preview",
  menuExplore: "Explore {0}",
  // Landing
  heroBadge: "Kanban, Event Calendar and Gantt",
  heroTitle: "Native SolidJS 2 UI",
  heroSecond: "crafted for desktop density.",
  heroLede: "{0} free components and blocks built natively for SolidJS 2—desktop-dense, token-driven, and copied straight into your codebase so you own every line.",
  showcase: {
    "title": "Live examples",
    "analytics": "Analytics",
    "board": "Board",
    "agent": "Agent",
    "view": "View component",
    "visitors": "Visitors",
    "signups": "Signups",
    "sales": "Sales",
    "sources": "Traffic sources",
    "range": "Date range",
    "direct": "Direct",
    "search": "Search",
    "referrals": "Referrals",
    "social": "Social",
    "email": "Email"
  },
  getStarted: "Get started",
  browseComponents: "Browse components",
  builtWith: "Built with",
  heroCaption: "An example analytics app built from AshlarUI components, with an agent answering a question.",
  statCategories: "categories",
  featured: "Featured",
  calendar: { previousMonth: "Previous month", nextMonth: "Next month", empty: "No date selected" },
  liveTitle: "Try the components.",
  liveLede: "Change a setting, inspect a chart or open a component to see its code.",
  allCount: "All {0} components",
  whyTitle: "Made for tools people use all day.",
  whyLede: "Every figure below runs live on SolidJS 2 signals, Kobalte keyboard semantics, and semantic CSS variables.",
  principles: [
    ["Desktop density", "28px controls, 13px text and a tight rhythm, so working screens fit the data instead of the padding."],
    ["Keyboard first", "Built on Kobalte: focus, arrow keys, typeahead and screen reader names come with every part."],
    ["Tokens, not overrides", "Colour, radius, motion and type are CSS variables. Change the theme once and every part follows."],
    ["Yours to edit", "Copy the source in with the shadcn CLI. No wrapper package to fight when your design moves on."],
  ],
  themeTitle: "One set of colours for every component.",
  themeLede: "Pick a palette and a colour scheme. The whole page, charts and calendar included, reads the same tokens.",
  themeLink: "How theming works",
  proSection: {
    eyebrow: "Full TypeScript source · Zero runtime lock-in",
    title: "Production blocks, owned in full.",
    lede: "Built purely from free AshlarUI primitives and delivered as readable TypeScript files. Copy a block into your repo, inspect every line, and adapt it to your domain.",
    explore: "Explore AshlarUI Pro",
    blocksCount: "{0} blocks",
    ownership: "100% TypeScript source · Built only on MIT AshlarUI primitives · Edit every line",
    previewSoon: "Preview soon",
    core: {
      title: "Core Pro Blocks",
      description: "High-density application building blocks for SaaS workbenches, admin tools, and structured navigation.",
      footer: "Single-file TSX blocks · Composed exclusively from free AshlarUI primitives",
      items: {
        "data-grid": "Grouping, totals, Query Builder filters, column views, detail drawer, and CSV export.",
        "query-builder": "Composable filter rules and nested all/any groups stored as a plain JSON tree.",
        "sidebar-index": "Dense hierarchical workspace index with keyboard traversal and live filtering.",
        "admin-dashboard": "Complete store back office with KPIs, daily revenue, top products, orders, and customers.",
        "mega-menu": "Header catalogue panel with category counts, live preview cards, and footer actions.",
      },
    },
    trading: {
      title: "Trading & Fintech Pack",
      description: "Purpose-built analytical blocks for trade journals, risk desks, and execution review.",
      footer: "Domain-specific workflows · Shared tokens, charts, and keyboard semantics",
      items: {
        "pnl-calendar": "Daily P&L month heatmap with weekly totals and full-year mini heatmaps.",
        "trade-entry": "Drawer form computing P&L, R-multiple, risk, and hold time as you type.",
        "performance-analytics": "Equity curve with underwater drawdown, setup/symbol splits, and R-multiple distribution.",
        "trade-import": "Three-step broker CSV importer with column mapping, validation, and duplicate detection.",
      },
    },
  },
  startTitle: "Start with the theme.",
  startLede: "Add the tokens once, then pull in components as you need them.",
  startLink: "Read the installation guide",
  licensed: "Free components are MIT licensed.",
  footer: "Footer",
  figures: {
    figure: "Fig",
    reactivity: {
      title: "Fine-grained SolidJS 2",
      body: "Trigger a signal or click any row. Only that exact text node updates—the component tree never re-renders.",
      hint: "Live signals",
      patchOne: "Update 1 signal",
      burst: "Burst ×4",
      renders: "Tree renders: {0}",
      patches: "Nodes patched: {0}",
      metrics: { latency: "Latency", throughput: "Throughput", queue: "Queue", uptime: "Uptime" },
    },
    density: { title: "Dense by default", body: "Rows are 28px. Switch to the roomier size and count how much of the list falls off the screen.", hint: "Click", compact: "Compact", comfortable: "Comfortable", rows: "{0} rows fit · {1}px each" },
    keyboard: { title: "The keyboard goes first", body: "Focus the grid and use the arrow keys. Every composite part moves like this, with names screen readers can say.", hint: "Arrow keys", position: "Row {0} · column {1}" },
    tokens: { title: "One token, every part", body: "Swap the role or the radius. The badge and buttons read the same variables, so they change together.", hint: "Click", roles: { primary: "Primary", success: "Success", warning: "Warning", destructive: "Danger" }, radius: "radius", save: "Save", cancel: "Cancel", shipped: "Shipped" },
  },
  // Category names
  cat: {
    Foundations: "Foundations",
    Forms: "Forms",
    Overlays: "Overlays",
    Display: "Display",
    Navigation: "Navigation",
    Text: "Text",
    Motion: "Motion",
    Effects: "Effects",
    Data: "Data",
    Charts: "Charts",
    Agents: "Agents",
    Blocks: "Blocks",
    Templates: "Templates",
  } as Record<string, string>,
  accents: { neutral: "Neutral", blue: "Blue", green: "Green", orange: "Orange", rose: "Rose", violet: "Violet" } as Record<string, string>,
};

export type Dict = typeof en;

const DICTS: Record<Locale, Dict> = { en, "zh-hant": zhHant, ja };

/** The site's words in a language. */
export function ui(locale: Locale): Dict {
  return DICTS[locale] ?? en;
}

/** The current page's language, from its URL prefix. */
export function useSiteLocale(): Accessor<Locale> {
  const locale = useLocale();
  return () => (LOCALES.find((l) => l.code === locale())?.code ?? DEFAULT_LOCALE) as Locale;
}

/**
 * The site's words in the current page's language. Read its fields where they render (JSX, a
 * memo) and they follow the language when the visitor switches it.
 */
export function useT(): Dict {
  return tOf(useSiteLocale());
}

/**
 * The site's words in a changing language. Every field read, nested groups included
 * (`t.showcase.title`), looks the word up again, so it follows `locale` where it is read.
 */
export function tOf(locale: () => Locale): Dict {
  return lazy(() => ui(locale()));
}

function lazy<T extends object>(read: () => T): T {
  return new Proxy({} as T, {
    get(_, key) {
      const value = (read() as Record<PropertyKey, unknown>)[key];
      return value && typeof value === "object" && !Array.isArray(value)
        ? lazy(() => (read() as Record<PropertyKey, object>)[key]!)
        : value;
    },
  });
}

/** A sidebar group's name (vite.config.ts `groups`) in a language. */
export function groupLabel(t: Dict, title: string): string {
  return title === "Getting started" ? t.gettingStarted : (t.cat[title] ?? title);
}

/** Puts site paths into the current page's language (see localize). */
export function useLocalize(): (path: string) => string {
  const locale = useSiteLocale();
  return (path) => localize(path, locale());
}

/** Fill "{0}", "{1}"… in a string. */
export function fmt(s: string, ...args: (string | number)[]): string {
  return s.replace(/\{(\d)\}/g, (_, i) => String(args[Number(i)] ?? ""));
}
