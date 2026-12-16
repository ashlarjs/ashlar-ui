import { Meta, Title } from "@solidjs/meta";
import { defineFileRoute } from "@solidjs/router/fs";
import { buttonVariants } from "@ashlar-ui/ui/components/button";
import {
  ArrowRightIcon,
  ArrowUpRightIcon,
  CalendarDaysIcon,
  CheckIcon,
  CopyIcon,
  ChartIcon,
  FilterIcon,
  GridIcon,
  MenuIcon,
  NavigationIcon,
  SlidersIcon,
  TableIcon,
  UploadIcon,
} from "@ashlar-ui/ui/icons";
import { ssg } from "ashlarjs";
import { PmCommand, SiteHeader } from "quartzdocs";
import { createMemo, createSignal, For, onCleanup, type Component } from "solid-js";
import { Aurora } from "@ashlar-ui/ui/components/aurora";
import LandingFigures from "../../components/site/landing-figures";
import LandingGallery from "../../components/site/landing-gallery";
import LandingGenUIShowcase from "../../components/site/landing-genui";
import LandingHeroBento from "../../components/site/landing-hero-bento";
import LandingMarquee from "../../components/site/landing-marquee";
import { SiteFooter } from "../../components/site/site-footer";
import { AshlarMark } from "../../components/site/logo";
import { COMPONENT_COUNT, getItem } from "../../lib/docs";
import { fmt, ui, useLocalize, useSiteLocale, useT, type Locale } from "../../lib/i18n";
import { CHANGELOG_HREF, COMPONENTS_HREF, REPO_URL } from "../../lib/pages";
import { SITE } from "../../lib/site";

export const route = defineFileRoute("/", { info: ssg() });

const count = COMPONENT_COUNT;
const installCommand = "pnpm dlx shadcn@latest add https://ashlarui.com/r/theme.json";

type ProBlock = {
  slug: string;
  fallbackTitle: string;
  icon: Component<{ class?: string }>;
  description: string;
};

/** Pro pages are not part of this site yet: every Pro block links to the Pro overview. */
const proBlocks = (blocks: ProBlock[]) =>
  blocks.map((item) => ({
    ...item,
    title: getItem(item.slug)?.title ?? item.fallbackTitle,
    href: "/docs/pro",
  }));

/** The landing page's collections and Pro packs, in a language. */
function homeData(locale: Locale) {
  const t = ui(locale);
  const collections = [
    {
      value: "featured",
      label: t.featured,
      demos: ["switch/settings-row", "line-chart", "timeline"],
    },
    { value: "forms", label: t.cat.Forms, demos: ["combobox", "rating", "file-upload"] },
    { value: "charts", label: t.cat.Charts, demos: ["gauge", "heatmap", "candlestick-chart"] },
    {
      value: "agents",
      label: t.cat.Agents,
      demos: ["thinking-loader", "agent-log", "glow-border"],
    },
  ].map(({ value, label, demos }) => ({
    value,
    label,
    examples: demos.map((demo) => {
      const name = demo.split("/")[0]!;
      return { demo, name, title: getItem(name)!.title };
    }),
  }));

  const coreProBlocks = proBlocks([
    {
      slug: "data-grid",
      fallbackTitle: "Data Grid",
      icon: TableIcon,
      description: t.proSection.core.items["data-grid"],
    },
    {
      slug: "query-builder",
      fallbackTitle: "Query Builder",
      icon: FilterIcon,
      description: t.proSection.core.items["query-builder"],
    },
    {
      slug: "sidebar-index",
      fallbackTitle: "Sidebar Index",
      icon: NavigationIcon,
      description: t.proSection.core.items["sidebar-index"],
    },
    {
      slug: "admin-dashboard",
      fallbackTitle: "Admin Dashboard",
      icon: GridIcon,
      description: t.proSection.core.items["admin-dashboard"],
    },
    {
      slug: "mega-menu",
      fallbackTitle: "Mega Menu",
      icon: MenuIcon,
      description: t.proSection.core.items["mega-menu"],
    },
  ]);

  const tradingProBlocks = proBlocks([
    {
      slug: "pnl-calendar",
      fallbackTitle: "P&L Calendar",
      icon: CalendarDaysIcon,
      description: t.proSection.trading.items["pnl-calendar"],
    },
    {
      slug: "trade-entry",
      fallbackTitle: "Trade Entry",
      icon: SlidersIcon,
      description: t.proSection.trading.items["trade-entry"],
    },
    {
      slug: "performance-analytics",
      fallbackTitle: "Performance Analytics",
      icon: ChartIcon,
      description: t.proSection.trading.items["performance-analytics"],
    },
    {
      slug: "trade-import",
      fallbackTitle: "Trade Import",
      icon: UploadIcon,
      description: t.proSection.trading.items["trade-import"],
    },
  ]);
  return { collections, coreProBlocks, tradingProBlocks };
}

const heading =
  "text-2xl font-semibold leading-[1.08] tracking-[-0.035em] text-balance sm:text-3xl lg:text-[2.4rem]";
const rail = "mx-auto max-w-7xl px-5 sm:px-8 lg:px-12";

const jsonLd = [
  {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: "AshlarUI",
    url: `${SITE}/`,
    description: "Dense, calm, accessible components for SolidJS 2.",
  },
  {
    "@context": "https://schema.org",
    "@type": "SoftwareSourceCode",
    name: "AshlarUI",
    description:
      "Dense, calm, accessible UI components for SolidJS 2, themed by tokens and installed with the shadcn CLI.",
    codeRepository: REPO_URL,
    programmingLanguage: ["TypeScript", "TSX"],
    license: "https://opensource.org/licenses/MIT",
  },
];

/**
 * One Pro pack as its own card. The packs sit side by side at equal height and their footer links
 * share a baseline, so a pack with fewer blocks reads as deliberate space, not a gap.
 */
function ProList(props: { title: string; lede: string; items: ReturnType<typeof proBlocks> }) {
  const localize = useLocalize();
  return (
    <div class="flex h-full flex-col overflow-hidden rounded-xl bg-background/60 shadow-[inset_0_0_0_1px_var(--border)]">
      <div class="px-5 pt-5 pb-3">
        <h3 class="text-base font-semibold tracking-tight">{props.title}</h3>
        <p class="mt-1 min-h-[2lh] text-ui-sm text-pretty text-muted-foreground">{props.lede}</p>
      </div>
      <ul class="flex flex-col px-2 pb-2">
        <For each={props.items}>
          {(item) => {
            const Icon = item.icon;
            return (
              <li>
                <a
                  href={localize(item.href)}
                  title={item.description}
                  class="group flex h-14 items-center gap-3 rounded-lg px-3 outline-none transition-colors hover:bg-secondary/70 focus-key:bg-focus-highlight"
                >
                  <Icon class="size-4 shrink-0 text-muted-foreground transition-colors group-hover:text-foreground" />
                  <span class="min-w-0 flex-1">
                    <span class="block text-ui font-medium text-foreground">{item.title}</span>
                    <span class="block truncate text-ui-sm text-muted-foreground">
                      {item.description}
                    </span>
                  </span>
                  <ArrowUpRightIcon class="size-4 shrink-0 text-muted-foreground opacity-0 transition-all group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-foreground group-hover:opacity-100 motion-reduce:transition-none" />
                </a>
              </li>
            );
          }}
        </For>
      </ul>
      <a
        href={localize("/docs/pro")}
        class="group mt-auto flex items-center justify-between border-t border-border/70 px-5 py-3.5 text-ui-sm font-medium text-muted-foreground outline-none transition-colors hover:text-foreground focus-key:bg-focus-highlight"
      >
        <span>Explore {props.items.length} blocks</span>
        <ArrowRightIcon class="size-3.5 transition-transform group-hover:translate-x-0.5 motion-reduce:transition-none" />
      </a>
    </div>
  );
}

export default function Home() {
  const locale = useSiteLocale();
  const t = useT();
  const localize = useLocalize();
  const data = createMemo(() => homeData(locale()));
  const [copied, setCopied] = createSignal(false);
  let copyTimer: ReturnType<typeof setTimeout> | undefined;
  onCleanup(() => clearTimeout(copyTimer));

  const copyInstall = () => {
    void navigator.clipboard?.writeText(installCommand).then(() => {
      setCopied(true);
      clearTimeout(copyTimer);
      copyTimer = setTimeout(() => setCopied(false), 1800);
    });
  };

  return (
    <div class="min-h-svh bg-background">
      <Title>AshlarUI · Dense, calm, accessible components for SolidJS 2</Title>
      <Meta name="description" content={fmt(t.heroLede, count)} />
      <script type="application/ld+json" innerHTML={JSON.stringify(jsonLd)} />
      <SiteHeader transparent />

      <main class="relative overflow-x-clip">
        <section class="relative isolate overflow-hidden">
          <div
            aria-hidden="true"
            class="hero-aurora pointer-events-none absolute inset-x-0 top-0 -z-10 h-[min(876px,100svh)] [mask-image:linear-gradient(to_bottom,black_55%,transparent)]"
          >
            <Aurora
              class="size-full"
              colors={["var(--hero-a1)", "var(--hero-a2)", "var(--hero-a3)", "var(--hero-a4)"]}
              speed={26}
              blur={64}
              intensity={0.9}
            />
          </div>
          <div class="mx-auto flex max-w-5xl flex-col items-center px-5 pt-34 text-center sm:px-8 sm:pt-38 lg:pt-42">
            <a
              href={localize(CHANGELOG_HREF)}
              class="group inline-flex items-center gap-3 rounded-full px-1 py-1 text-ui-sm font-medium text-foreground/72 outline-none transition-colors hover:text-foreground focus-key:focus-underline"
            >
              <span class="relative inline-flex flex-col items-center pe-0.5 pb-1">
                <span class="bg-linear-to-r from-[oklch(62%_0.17_237)] via-[oklch(58%_0.24_293)] to-[oklch(63%_0.24_354)] bg-clip-text text-[14px] font-semibold italic tracking-tight text-transparent dark:from-[oklch(80%_0.12_230)] dark:via-[oklch(76%_0.15_294)] dark:to-[oklch(78%_0.16_350)]">
                  {t.newBadge}
                </span>
                <svg
                  aria-hidden="true"
                  viewBox="0 0 40 6"
                  fill="none"
                  preserveAspectRatio="none"
                  class="absolute inset-x-0 bottom-0 h-1.5 w-full"
                >
                  <defs>
                    <linearGradient id="new-squiggle" x1="0" x2="1" y1="0" y2="0">
                      <stop offset="0" stop-color="oklch(74.6% 0.16 232.66)" />
                      <stop offset="0.5" stop-color="oklch(70.2% 0.183 293.54)" />
                      <stop offset="1" stop-color="oklch(71.8% 0.202 349.76)" />
                    </linearGradient>
                  </defs>
                  <path
                    d="M1 3.5 C 7 0.5, 12 6, 20 3 S 33 0.5, 39 3.5"
                    stroke="url(#new-squiggle)"
                    stroke-width="1.6"
                    stroke-linecap="round"
                  />
                </svg>
              </span>
              <span aria-hidden="true" class="h-3.5 w-px bg-foreground/20" />
              <span>{t.heroBadge}</span>
              <ArrowRightIcon class="size-3 transition-transform group-hover:translate-x-0.5 motion-reduce:transition-none" />
            </a>

            <h1 class="mt-6 text-[clamp(2.4rem,5.2vw,4.25rem)] leading-[1.04] font-semibold tracking-[-0.042em] text-balance text-foreground">
              {t.heroTitle}
              <span class="block text-foreground/58">{t.heroSecond}</span>
            </h1>

            <p class="mt-5 max-w-[34rem] text-[15.5px] leading-[1.62] text-pretty text-foreground/72 sm:text-[16.5px]">
              {fmt(t.heroLede, count)}
            </p>

            <div class="mt-8 flex flex-wrap items-center justify-center gap-3">
              <a
                href={localize("/docs/installation")}
                class={buttonVariants({ size: "lg" }) + " shadow-raised"}
              >
                {t.getStarted} <ArrowRightIcon data-icon="inline-end" />
              </a>
              <a
                href={localize(COMPONENTS_HREF)}
                class={
                  buttonVariants({ variant: "secondary", size: "lg" }) +
                  " bg-card/72 backdrop-blur-md hover:bg-card/92"
                }
              >
                {t.browseComponents}
              </a>
            </div>

            <div class="mt-7 inline-flex h-10 max-w-full items-center gap-2.5 rounded-full bg-card/55 ps-4 pe-1 font-mono text-[12.5px] shadow-[inset_0_0_0_1px_var(--border)] backdrop-blur-md">
              <span aria-hidden="true" class="text-foreground/40 select-none">
                $
              </span>
              <code class="min-w-0 truncate text-foreground/85">{installCommand}</code>
              <button
                type="button"
                onClick={copyInstall}
                aria-label={copied() ? "Copied" : "Copy the install command"}
                class="grid size-8 shrink-0 cursor-pointer place-items-center rounded-full text-foreground/60 outline-none transition-colors duration-instant hover:bg-foreground/[0.08] hover:text-foreground focus-key:bg-focus-highlight"
              >
                {copied() ? (
                  <CheckIcon class="size-3.5 text-success" />
                ) : (
                  <CopyIcon class="size-3.5" />
                )}
              </button>
            </div>
          </div>

          <div
            aria-label="Interactive component stage"
            role="region"
            class={rail + " relative pb-14 lg:pb-20"}
          >
            <div class="mt-12 rounded-[22px] bg-background/60 p-2 shadow-[inset_0_0_0_1px_var(--border-strong)] backdrop-blur-xl sm:p-3">
              <LandingHeroBento locale={locale()} />
            </div>
          </div>
        </section>

        <section aria-label="Component ticker" class="border-y border-border/60 bg-background py-5">
          <LandingMarquee />
        </section>

        <section aria-labelledby="live" class="border-t border-border/70">
          <div class={rail + " py-18 lg:py-26"}>
            <div class="max-w-xl">
              <span class="font-mono text-[11px] tracking-[0.18em] text-muted-foreground uppercase">
                01 / Play in place
              </span>
              <h2 id="live" class={"mt-2.5 " + heading}>
                {t.liveTitle}
              </h2>
              <p class="mt-2.5 text-base leading-relaxed text-pretty text-muted-foreground">
                {t.liveLede}
              </p>
            </div>
            <LandingGallery
              locale={locale()}
              groups={data().collections}
              all={{ href: localize(COMPONENTS_HREF), label: fmt(t.allCount, count) }}
            />
          </div>
        </section>

        <section aria-labelledby="genui" class="border-t border-border/70">
          <div class={rail + " py-18 lg:py-26"}>
            <div class="mb-8 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
              <div class="max-w-3xl">
                <span class="font-mono text-[11px] tracking-[0.18em] text-muted-foreground uppercase">
                  02 / Generative UI
                </span>
                <h2 id="genui" class={"mt-2.5 " + heading}>
                  Stream live interfaces from OpenUI Lang.
                </h2>
                <p class="mt-2.5 text-base leading-relaxed text-pretty text-muted-foreground">
                  Schema-typed catalog, incremental streaming parser, and fine-grained Solid 2
                  updates — let agents render real AshlarUI charts, KPIs, and forms safely.
                </p>
              </div>
              <a
                href={localize("/docs/generative-ui")}
                class="group inline-flex shrink-0 items-center gap-1.5 rounded-lg px-2 py-1.5 text-ui-sm font-medium text-muted-foreground outline-none transition-colors hover:text-foreground focus-key:focus-underline"
              >
                Explore @ashlar-ui/genui
                <ArrowRightIcon class="size-3.5 transition-transform group-hover:translate-x-0.5 motion-reduce:transition-none" />
              </a>
            </div>
            <LandingGenUIShowcase />
          </div>
        </section>

        <section aria-labelledby="why" class="border-t border-border/70">
          <div class={rail + " py-18 lg:py-26"}>
            <div class="max-w-2xl">
              <span class="font-mono text-[11px] tracking-[0.18em] text-muted-foreground uppercase">
                03 / Architecture & Craft
              </span>
              <h2 id="why" class={"mt-2.5 " + heading}>
                {t.whyTitle}
              </h2>
            </div>
            <div class="mt-8">
              <LandingFigures labels={t.figures} />
            </div>
          </div>
        </section>

        <section aria-labelledby="pro" class="border-t border-border/70">
          <div class={rail + " py-18 lg:py-26"}>
            <div class="rounded-2xl bg-card p-6 shadow-[inset_0_0_0_1px_var(--border)] sm:p-8 lg:p-12">
              <div class="flex flex-col items-start justify-between gap-4 border-b border-border/70 pb-8 lg:flex-row lg:items-end">
                <div class="max-w-2xl">
                  <div class="inline-flex items-center gap-2 font-mono text-[11px] tracking-[0.18em] text-muted-foreground uppercase">
                    <AshlarMark size={13} class="text-foreground" />
                    <span>{t.proSection.eyebrow}</span>
                  </div>
                  <h2 id="pro" class={"mt-2.5 " + heading}>
                    {t.proSection.title}
                  </h2>
                  <p class="mt-2.5 text-base leading-relaxed text-pretty text-muted-foreground">
                    {t.proSection.lede}
                  </p>
                </div>
                <a
                  href={localize("/docs/pro")}
                  class={buttonVariants({ size: "sm" }) + " shrink-0"}
                >
                  {t.proSection.explore} <ArrowRightIcon data-icon="inline-end" />
                </a>
              </div>
              <div class="mt-8 grid gap-4 lg:grid-cols-2">
                <ProList
                  title={t.proSection.core.title}
                  lede={t.proSection.core.description}
                  items={data().coreProBlocks}
                />
                <ProList
                  title={t.proSection.trading.title}
                  lede={t.proSection.trading.description}
                  items={data().tradingProBlocks}
                />
              </div>
            </div>
          </div>
        </section>

        <section aria-labelledby="start" class="border-t border-border/70">
          <div class={rail + " py-20 lg:py-28"}>
            <div class="mx-auto flex max-w-4xl flex-col items-center rounded-2xl bg-card px-6 py-14 text-center shadow-[inset_0_0_0_1px_var(--border)] sm:px-12 sm:py-16">
              <AshlarMark size={28} class="mb-5 text-foreground" />
              <h2 id="start" class={heading}>
                {t.startTitle}
              </h2>
              <p class="mt-3 max-w-lg text-base text-pretty text-muted-foreground">{t.startLede}</p>
              <div class="mt-7 w-full max-w-2xl text-start">
                <PmCommand command={installCommand} />
              </div>
              <div class="mt-6 flex flex-wrap items-center justify-center gap-3">
                <a href={localize("/docs/installation")} class={buttonVariants({ size: "lg" })}>
                  {t.startLink} <ArrowRightIcon data-icon="inline-end" />
                </a>
                <a
                  href={localize("/docs/theming")}
                  class={buttonVariants({ variant: "secondary", size: "lg" })}
                >
                  {t.themeLink}
                </a>
              </div>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
