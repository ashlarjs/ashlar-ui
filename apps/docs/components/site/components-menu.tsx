import type { JSX } from "@solidjs/web";
import { createMemo, createSignal, onSettled, type Component } from "solid-js";
import { sidebarGroups } from "quartzdocs";
import { BorderBeam } from "@ashlar-ui/ui/components/border-beam";
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuTrigger,
} from "@ashlar-ui/ui/components/navigation-menu";
import { Demo } from "@/components/docs/demo";
import { demoLoader } from "@/components/docs/demos";
import { AshlarMark } from "@/components/site/logo";
import proItems from "@/content/pro-items.json";
import { htmlLang, localize, tOf, translatorFor, useSiteLocale, type Locale } from "@/lib/i18n";
import { NEW } from "@/lib/nav";

/*
 * The header's Components menu, built with the Pro Mega Menu (D-012). Pro source lives in the
 * private checkout, so it is globbed: builds without it get an empty map, `ComponentsMenu` is
 * undefined, and the header keeps the plain Components link.
 */
const pro = import.meta.glob<{ MegaMenuPanel: Component<Record<string, unknown>> }>(
  "@ashlarui-pro/src/components/mega-menu.tsx",
  { eager: true },
);
const MegaMenuPanel = Object.values(pro)[0]?.MegaMenuPanel as Component<Record<string, unknown>> | undefined;
const note = import.meta.glob<{ SidebarNote: Component<{ children: JSX.Element; class?: string }> }>(
  "@ashlarui-pro/src/components/sidebar-index.tsx",
  { eager: true },
);
const SidebarNote = Object.values(note)[0]?.SidebarNote as
  | Component<{ children: JSX.Element; class?: string }>
  | undefined;

const COMPONENTS_HREF = "/docs/components";
const PRO = new Set(proItems.map((i) => i.name));
/** Compact Forms demos that fit the three-row preview grid. */
const FEATURED_FORMS = ["button", "segmented-control", "rating", "input", "input-otp", "switch", "checkbox", "slider", "number-input"];

/** Effects shown as a card on the page rather than as a surface: these keep their margin. */
const CONTAINED_EFFECTS = new Set(["border-beam", "spotlight"]);

type MenuItem = { name: string; title: string; href: string; pro: boolean; isNew: boolean };

/*
 * Built on first use, not at import: Quartzdocs' header imports this module (the `header` option)
 * while "quartzdocs" itself is still loading, so sidebarGroups is not there yet at import time.
 */
const once = <T,>(make: () => T) => {
  let value: T | undefined;
  return () => (value ??= make());
};

/** The component groups of the docs sidebar (not the guides), Forms first. */
const groups = once(() =>
  sidebarGroups()
  .filter((g) => g.title !== "Getting started")
  .map((g) => ({
    title: g.title,
    items: g.pages.map((p): MenuItem => {
      const name = p.url.replace(/^\/docs\//, "");
      return { name, title: p.title, href: p.url, pro: PRO.has(name), isNew: NEW.has(name) };
    }),
  }))
  .sort((a, b) => Number(b.title === "Forms") - Number(a.title === "Forms")),
);

/** The pages whose section is Components, for the header's current link. */
export const componentPages = once(() => new Set([COMPONENTS_HREF, ...groups().flatMap((g) => g.items.map((i) => i.href))]));
/** Free components and blocks; Pro previews are not counted (lib/docs.ts COMPONENT_COUNT). */
const freeCount = once(() => groups().reduce((n, g) => n + g.items.filter((i) => !i.pro).length, 0));

const proBadge = (locale: Locale) => () => (
  <span class="ms-auto inline-flex h-4.5 shrink-0 items-center gap-1 text-[10px] leading-none font-medium tracking-normal text-primary-text">
    <AshlarMark size={10} class="shrink-0" />
    {translatorFor(locale)("proBadge")}
  </span>
);

// Fit large examples without changing the layout that determines their natural size. Effects are
// surfaces, so they cover the frame (slightly overscanned to crop their own rounded corners).
function MenuPreview(props: { item: MenuItem; width: string; cover?: boolean }) {
  let frame!: HTMLDivElement;
  let content!: HTMLDivElement;
  onSettled(() => {
    const observer = new ResizeObserver(() => {
      const fw = frame.clientWidth / content.offsetWidth;
      const fh = frame.clientHeight / content.offsetHeight;
      const scale = props.cover ? Math.max(fw, fh) * 1.04 : Math.min(1, fw * 0.92, fh);
      if (Number.isFinite(scale)) content.style.transform = `scale(${scale})`;
    });
    observer.observe(frame);
    observer.observe(content);
    return () => observer.disconnect();
  });
  return (
    <div ref={frame} class={"flex w-full items-center justify-center " + (props.cover ? "h-full" : "h-[90%]")}>
      <div ref={content} class={"flex shrink-0 items-center justify-center " + (props.cover ? "w-max" : props.width)}>
        <Demo id={props.item.name} load={demoLoader(props.item.name)} />
      </div>
    </div>
  );
}

/** The menu's categories in a language, built once per language. */
const categoryCache = new Map<Locale, ReturnType<typeof makeCategories>>();
const categoriesIn = (locale: Locale) => {
  let value = categoryCache.get(locale);
  if (!value) categoryCache.set(locale, (value = makeCategories(locale)));
  return value;
};

const makeCategories = (locale: Locale) => {
  const t = translatorFor(locale);
  return groups().map((g) => {
  const id = g.title.toLowerCase();
  const page = g.title === "Templates" || g.title === "Blocks";
  const items = g.title === "Forms" ? FEATURED_FORMS.flatMap((n) => g.items.filter((i) => i.name === n)) : g.items;
  return {
    id,
    label: t("cat")[g.title] ?? g.title,
    href: localize(`${COMPONENTS_HREF}#${id}`, locale),
    count: g.items.length,
    summary: t(g.items.length === 1 ? "menuSummaryOne" : "menuSummary", { count: g.items.length, category: t("cat")[g.title] ?? g.title }),
    entries: items.slice(0, 9).map((e) => {
      const chart = id === "charts" && e.name !== "sparkline";
      const menu = e.name === "mega-menu";
      const width = page && !menu ? "w-[76rem]" : id === "data" ? "w-[52rem]" : "w-full";
      return {
        title: e.title,
        href: localize(e.href, locale),
        badge: e.pro ? proBadge(locale) : e.isNew && SidebarNote ? () => <SidebarNote>{t("newBadge")}</SidebarNote> : undefined,
        previewOverlay: e.pro
          ? () => <BorderBeam duration={8} length={90} width={1} color="var(--primary)" class="pointer-events-none !absolute inset-0 z-10 rounded-[inherit]" />
          : e.isNew
            ? () => <BorderBeam duration={6} length={80} width={1} color="oklch(0.72 0.19 290)" class="pointer-events-none !absolute inset-0 z-10 rounded-[inherit]" />
            : undefined,
        // Responsive charts measure the transformed bounds themselves: render at 1:1. The menu
        // demo is just a trigger row, even though it lives under Blocks.
        previewScale: chart || menu ? 1 : undefined,
        preview: () =>
          chart ? (
            <div class="flex w-[90%] items-center justify-center [&_svg_text]:text-[8px] [&_[data-slot=chart-plot]~*]:hidden [&_[data-slot=heatmap]>:last-child]:hidden">
              <Demo id={e.name} load={demoLoader(e.name)} options={e.name === "heatmap" ? { gap: 1 } : undefined} />
            </div>
          ) : (
            <MenuPreview item={e} width={width} cover={id === "effects" && !CONTAINED_EFFECTS.has(e.name)} />
          ),
      };
    }),
  };
});
};

function Menu(props: { current: boolean; class?: string }) {
  const Panel = MegaMenuPanel!;
  const locale = useSiteLocale();
  const t = tOf(locale);
  const categories = createMemo(() => categoriesIn(locale()));
  // Kobalte focuses the trigger before opening on hover. That scripted focus can match
  // :focus-visible until the panel takes focus. Escape may come from the portal.
  const [pointerFocus, setPointerFocus] = createSignal(false);
  onSettled(() => {
    const keyboard = () => setPointerFocus(false);
    document.addEventListener("keydown", keyboard, true);
    return () => document.removeEventListener("keydown", keyboard, true);
  });
  // Only warm the first panel's demos. Demo loads the other categories when they mount.
  const preload = () => {
    for (const entry of groups()[0]?.items ?? []) void demoLoader(entry.name)?.();
  };
  return (
    <NavigationMenu aria-label={t("components")} skipDelayDuration={120} highlight={false} prewarm>
      {/* This viewport has one panel. Keep previews mounted until the viewport exits,
          even if an animation inside a demo ends during dismissal. */}
      <NavigationMenuItem forceMount>
        <NavigationMenuTrigger
          data-focus="text"
          aria-current={props.current ? "page" : undefined}
          data-pointer-focus={pointerFocus() ? "" : undefined}
          onPointerEnter={() => {
            setPointerFocus(true);
            preload();
          }}
          onFocus={preload}
          class={
            props.class ??
            "h-8 gap-1 rounded-lg px-2 text-ui text-muted-foreground hover:bg-transparent hover:text-foreground focus-key:focus-underline data-expanded:bg-secondary data-expanded:text-foreground aria-[current=page]:bg-transparent aria-[current=page]:text-foreground aria-[current=page]:data-expanded:bg-secondary xl:px-3"
          }
        >
          {t("components")}
        </NavigationMenuTrigger>
        <NavigationMenuContent>
          <Panel
            categories={categories()}
            all={{ label: t("menuAll"), href: localize(COMPONENTS_HREF, locale()), count: freeCount() }}
            locale={htmlLang(locale())}
            class="max-h-[calc(100svh-6rem)] overflow-y-auto overscroll-contain [&>div:first-child]:min-h-fit [&_[data-slot=mega-menu-categories]]:pe-2"
            previewScale={0.62}
            rows={3}
            defaultCategory={categories()[0]?.id}
            labels={{ explore: (c: string) => t("menuExplore", { category: c }) }}
          />
        </NavigationMenuContent>
      </NavigationMenuItem>
    </NavigationMenu>
  );
}

/** The Components mega menu, or undefined when the build has no Pro checkout. */
export const ComponentsMenu = MegaMenuPanel ? Menu : undefined;
