import { FloatingOutline } from "@ashlar-ui/ui/components/floating-outline";
import { createSignal, onSettled, Show } from "solid-js";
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
      offset={6} class="max-lg:hidden xl:hidden z-20" />
  );
}

/** The compact outline in the second row of the docs header. */
export function TocPopover(props: { title: string; items: TocItem[]; locale?: Locale }) {
  // A portalled popover would outlive its hidden trigger when the viewport widens.
  const [compact, setCompact] = createSignal(true);
  onSettled(() => {
    const media = matchMedia("(width < 64rem)");
    const sync = () => setCompact(media.matches);
    sync();
    media.addEventListener("change", sync);
    return () => media.removeEventListener("change", sync);
  });
  return (
    <Show when={compact() && props.items.length > 1}>
      <OutlinePopover items={toItems(props.items)} title={props.title} aria-label={ui(props.locale ?? "en").onThisPage} activeLine={120} class="w-full" />
    </Show>
  );
}
