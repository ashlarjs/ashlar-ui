import { Show } from "solid-js";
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
      <Outline items={toItems(props.items)} title={ui(props.locale ?? "en").onThisPage} class="text-ui-sm" />
    </Show>
  );
}

/** The same outline folded into a button above the article, below the rail's breakpoint. */
export function TocPopover(props: { items: TocItem[]; locale?: Locale }) {
  return (
    <Show when={props.items.length > 1}>
      <OutlinePopover items={toItems(props.items)} title={ui(props.locale ?? "en").onThisPage} class="w-full" />
    </Show>
  );
}
