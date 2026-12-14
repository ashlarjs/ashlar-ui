import { animate } from "motion";
import { DURATION, EASE_OUT, reducedMotion } from "@ashlar-ui/ui/lib/motion";
import { FloatingOutline } from "@ashlar-ui/ui/components/floating-outline";
import { createSignal, onSettled, Show } from "solid-js";
import { LocaleProvider } from "@ashlar-ui/ui/components/locale-provider";
import { Outline, OutlinePopover, type OutlineItem } from "@ashlar-ui/ui/components/outline";
import { ui, type Locale } from "@/lib/i18n";

export type TocItem = { depth: number; slug: string; text: string };

/** Astro's headings as Outline items: h2 to h4 only (the page title is the h1). */
function toItems(items: TocItem[]): OutlineItem[] {
  return items
    .filter((i) => i.depth >= 2 && i.depth <= 4)
    .map((i) => ({ id: i.slug, title: i.text, depth: i.depth as OutlineItem["depth"] }));
}

/** "On this page" rail beside the article, on wide screens. */
export default function Toc(props: { items: TocItem[]; locale?: Locale }) {
  return (
    <Show when={props.items.length > 1}>
      <Outline items={toItems(props.items)} title={ui(props.locale ?? "en").onThisPage} class="text-ui" />
    </Show>
  );
}

/** Keep the article wide between the compact and three-column layouts. */
export function TocFloating(props: { items: TocItem[]; locale: Locale }) {
  return (
    <FloatingOutline items={toItems(props.items)} title={ui(props.locale).onThisPage}
      offset={6} class="max-md:hidden xl:hidden z-20" />
  );
}

/** The compact outline in the second row of the docs header. */
export function TocPopover(props: { title: string; items: TocItem[]; locale?: Locale }) {
  // A portalled popover would outlive its hidden trigger when the viewport widens.
  const [compact, setCompact] = createSignal(true);
  onSettled(() => {
    const media = matchMedia("(width < 48rem)");
    const bar = document.querySelector<HTMLElement>("[data-docs-toc]");
    const title = document.querySelector<HTMLElement>("[data-docs-intro] h1");
    const header = document.querySelector<HTMLElement>("[data-site-header]");
    if (!bar || !title || !header) return;
    let visible = false;
    let motion: ReturnType<typeof animate> | undefined;
    const sync = () => {
      const bounds = title.getBoundingClientRect();
      const show = media.matches && window.scrollY > 0 && bounds.height > 0 &&
        bounds.bottom <= header.getBoundingClientRect().bottom;
      if (show === visible) return;
      visible = show;
      motion?.stop();
      bar.inert = !show;
      if (show) bar.style.visibility = "visible";
      // Unmount an open portal immediately when leaving compact mode.
      if (show || !media.matches) setCompact(show);
      motion = animate(bar, { opacity: show ? 1 : 0, y: show ? 0 : -6 }, {
        duration: reducedMotion() ? 0 : show ? DURATION.standard : DURATION.quick,
        ease: EASE_OUT,
        onComplete() {
          if (!visible) {
            bar.style.visibility = "hidden";
            setCompact(false);
          }
        },
      });
    };
    // Astro may restore scroll after hydration. Recheck on the next paint, including
    // jumps from below the viewport to above it that never cross an observer threshold.
    let frame = 0;
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(() => { frame = 0; sync(); });
    };
    const observer = new ResizeObserver(schedule);
    observer.observe(title);
    window.addEventListener("scroll", schedule, { passive: true });
    document.addEventListener("astro:page-load", schedule);
    sync();
    media.addEventListener("change", sync);
    return () => {
      window.removeEventListener("scroll", schedule);
      document.removeEventListener("astro:page-load", schedule);
      cancelAnimationFrame(frame);
      observer.disconnect();
      media.removeEventListener("change", sync);
      motion?.stop();
    };
  });
  return (
    <Show when={compact() && props.items.length > 1}>
      <LocaleProvider locale={props.locale} labels={props.locale === "zh-hant" ? { backToTop: "回到頂端" } : undefined}>
        <OutlinePopover presentation="header" backToTop={false} items={toItems(props.items)} title={props.title} aria-label={ui(props.locale ?? "en").onThisPage} activeLine={104} class="w-full" />
      </LocaleProvider>
    </Show>
  );
}
