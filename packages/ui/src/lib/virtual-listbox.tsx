import type { JSX } from "@solidjs/web";
import { For, Show, createContext, createEffect, createMemo, onSettled, untrack, useContext, type Accessor } from "solid-js";
import { createVirtualizer } from "./virtual";

/*
 * Virtual rows for a Kobalte listbox (Select, Combobox, MultiSelect). Only the rows in view, plus
 * an overscan, are in the DOM; two spacer rows hold the scroll height, so rows stay in normal flow
 * and the highlight glide, padding and `:empty` all keep working.
 *
 * The root decides whether to virtualize (`virtualized`, or past VIRTUAL_LISTBOX_THRESHOLD options)
 * and hands its row renderers down through VirtualListboxContext; the content's listbox reads it.
 */

/** Option count from which a listbox virtualizes when `virtualized` is not set. */
export const VIRTUAL_LISTBOX_THRESHOLD = 100;

type ListNode = { key: string; type: string; index: number };
type ListCollection = { getSize: () => number; at: (index: number) => ListNode | undefined; getItem: (key: string) => ListNode | undefined };

export type VirtualListboxRender = {
  /** Whether the listbox virtualizes. */
  enabled: () => boolean;
  item: (node: never) => JSX.Element;
  section?: (node: never) => JSX.Element;
};

export const VirtualListboxContext = createContext<VirtualListboxRender | undefined>(undefined);

/** Options in a flat or grouped list, to compare with the threshold. */
export function countOptions(options: unknown, groupChildren?: unknown): number {
  if (!Array.isArray(options)) return 0;
  if (groupChildren == null) return options.length;
  let n = 0;
  for (const o of options) {
    const children = o && typeof o === "object" ? (o as Record<PropertyKey, unknown>)[groupChildren as PropertyKey] : undefined;
    n += Array.isArray(children) ? children.length + 1 : 1;
  }
  return n;
}

/** Whether to virtualize: an explicit `virtualized`, else past the threshold. */
export function shouldVirtualize(virtualized: boolean | undefined, options: unknown, groupChildren?: unknown) {
  return virtualized ?? countOptions(options, groupChildren) > VIRTUAL_LISTBOX_THRESHOLD;
}

/**
 * Props for a Kobalte `*.Listbox`. Kobalte reads `children` and `scrollToItem` only while the root
 * is virtualized; otherwise it renders every row itself.
 *
 *   const v = useVirtualListbox(() => 26);
 *   <KSelect.Listbox ref={v.ref} scrollToItem={v.scrollToItem}>{v.children}</KSelect.Listbox>
 */
export function useVirtualListbox(estimateSize: () => number) {
  const render = useContext(VirtualListboxContext);
  let scroller: HTMLElement | undefined;
  let scrollTo: ((key: string) => void) | undefined;
  return {
    ref: (el: HTMLElement) => {
      scroller = el;
    },
    scrollToItem: (key: string) => scrollTo?.(key),
    children: (items: Accessor<ListCollection>) =>
      render ? (
        <VirtualRows items={items} render={render} scroller={() => scroller} estimateSize={estimateSize} onScrollTo={(fn) => (scrollTo = fn)} />
      ) : null,
  };
}

function VirtualRows(props: {
  items: Accessor<ListCollection>;
  render: VirtualListboxRender;
  scroller: () => HTMLElement | undefined;
  estimateSize: () => number;
  onScrollTo: (fn: (key: string) => void) => void;
}) {
  // The listbox's own top padding: rows start below it.
  const pad = () => {
    const el = props.scroller();
    return el ? parseFloat(getComputedStyle(el).paddingTop) || 0 : 0;
  };
  const virtualizer = createVirtualizer(() => {
    const items = props.items();
    const size = props.estimateSize();
    return {
      count: items.getSize(),
      getScrollElement: () => props.scroller(),
      estimateSize: () => size,
      getItemKey: (index: number) => items.at(index)?.key ?? index,
      overscan: 8,
      scrollMargin: untrack(pad),
      scrollPaddingStart: untrack(pad),
      scrollPaddingEnd: untrack(pad),
    };
  });
  const instance = virtualizer.instance;

  // Kobalte scrolls to the selected row as the popup opens, before the virtualizer has its
  // scroller; hold that request until it mounts, then centre the row.
  let mounted = false;
  let pending: string | undefined;
  const scrollTo = (key: string, align: "auto" | "center" = "auto") => {
    if (!mounted) {
      pending = key;
      return;
    }
    const index = props.items().getItem(key)?.index;
    const item = index != null && index >= 0 ? instance["getMeasurements"]()[index] /* private in the types; the up-to-date layout */ : undefined;
    const el = props.scroller();
    if (!item || !el) return;
    // Scrolled here rather than with virtual-core's scrollToIndex, whose scroll anchoring pulls the
    // list back toward the previously focused row. The scroll event then moves the range.
    const p = instance.options.scrollPaddingStart;
    const target = () => {
      const view = el.clientHeight;
      let top = el.scrollTop;
      if (align === "center") top = item.start - (view - item.size) / 2;
      else if (item.start - p < top) top = item.start - p;
      else if (item.end + p > top + view) top = item.end + p - view;
      return Math.max(0, Math.min(top, instance.getTotalSize() + 2 * p - view));
    };
    // On open the list has not laid out yet (no height, no spacers) and the browser clamps the
    // offset: measure and retry for a few frames.
    let tries = 0;
    const apply = () => {
      const top = target();
      el.scrollTop = top;
      if ((el.clientHeight < item.size || Math.abs(el.scrollTop - top) > 1) && ++tries < 10) requestAnimationFrame(apply);
    };
    apply();
  };
  untrack(() => props.onScrollTo((key) => scrollTo(key)));
  onSettled(() => {
    mounted = true;
    if (pending !== undefined) scrollTo(pending, "center");
    pending = undefined;
    const el = props.scroller();
    // Rows come and go as the list scrolls; the browser's scroll anchoring would fight that.
    if (el) el.style.overflowAnchor = "none";
    // A focused row that scrolls out of range unmounts and focus falls to the body, where Home,
    // End and typeahead no longer reach the list. So once it leaves the view, focus moves to the
    // listbox: Kobalte keeps the focused key, keys keep working from there, and the row takes
    // focus back when it renders again. This runs in the capture phase, before virtual-core's own
    // scroll listener re-renders the rows, so focus never leaves the list.
    const onScroll = () => {
      const active = document.activeElement as HTMLElement | null;
      if (!el || !active || active === el || !el.contains(active)) return;
      const r = active.getBoundingClientRect();
      const v = el.getBoundingClientRect();
      if (r.bottom <= v.top || r.top >= v.bottom) el.focus({ preventScroll: true });
    };
    const onFocusIn = () => (hadFocus = true);
    const onFocusOut = (e: FocusEvent) => {
      if (e.relatedTarget && !el?.contains(e.relatedTarget as Node)) hadFocus = false;
    };
    el?.addEventListener("scroll", onScroll, { capture: true, passive: true });
    el?.addEventListener("focusin", onFocusIn);
    el?.addEventListener("focusout", onFocusOut);
    hadFocus = !!el?.contains(document.activeElement);
    return () => {
      el?.removeEventListener("scroll", onScroll, { capture: true });
      el?.removeEventListener("focusin", onFocusIn);
      el?.removeEventListener("focusout", onFocusOut);
    };
  });
  let hadFocus = false;

  type Entry = { key: string; gap: number; node?: ListNode };
  // The rows in range between two spacers that stand in for the rows above and below.
  const entries = createMemo(() => {
    const items = props.items();
    const virtual = virtualizer.items();
    const total = virtualizer.totalSize();
    const margin = instance.options.scrollMargin;
    const out: Entry[] = [];
    for (const v of virtual) {
      const node = items.at(v.index);
      if (node) out.push({ key: node.key, gap: 0, node });
    }
    if (!virtual.length) return out;
    const top = virtual[0].start - margin;
    const bottom = total - (virtual[virtual.length - 1].end - margin);
    if (top > 0.5) out.unshift({ key: "gap:top", gap: top });
    if (bottom > 0.5) out.push({ key: "gap:bottom", gap: bottom });
    return out;
  });

  // A new filter starts at the top of its matches, not wherever the old list was scrolled.
  createEffect(
    () => props.items(),
    (_items, prev) => {
      const el = props.scroller();
      if (prev !== undefined && el) el.scrollTop = 0;
    },
  );

  // Rows with their own layout (descriptions, icons) differ from the estimate: measure what renders.
  createEffect(
    () => entries(),
    (list) => {
      const el = props.scroller();
      if (!el) return;
      // Fallback for a focused row removed without a scroll (the list changed under it).
      if (hadFocus && !el.contains(document.activeElement)) el.focus({ preventScroll: true });
      for (const { node } of list) {
        if (!node) continue;
        const row = el.querySelector<HTMLElement>(`[data-key="${CSS.escape(node.key)}"]`);
        const h = row?.offsetHeight;
        if (h && Math.abs(h - (instance.measurementsCache[node.index]?.size ?? h)) > 0.5) instance.resizeItem(node.index, h);
      }
    },
  );

  return (
    <>
      {/* Holds the full scroll height while rows swap, so a layout read mid-swap (a row taking
          focus) never sees a short list and clamps the scroll offset. Its negative margin keeps
          it out of the flow. */}
      <Show when={virtualizer.totalSize() > 0}>
        <li
          role="presentation"
          aria-hidden="true"
          data-slot="virtual-sizer"
          class="pointer-events-none invisible"
          style={{ height: `${virtualizer.totalSize()}px`, "margin-bottom": `-${virtualizer.totalSize()}px` }}
        />
      </Show>
    <For each={entries()} keyed={(e) => e.key}>
      {(entry) =>
        untrack(entry).node ? (
          untrack(entry).node!.type === "section" ? (
            props.render.section?.(untrack(entry).node as never)
          ) : (
            props.render.item(untrack(entry).node as never)
          )
        ) : (
          <li role="presentation" aria-hidden="true" data-slot="virtual-spacer" style={{ height: `${entry().gap}px` }} />
        )
      }
    </For>
    </>
  );
}
