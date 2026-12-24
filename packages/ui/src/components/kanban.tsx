import type { JSX } from "@solidjs/web";
import { Portal } from "@solidjs/web";
import { For, Show, createMemo, createSignal, createUniqueId, flush, onCleanup, untrack } from "solid-js";
import { reducedMotion } from "../lib/motion";
import { cn } from "../lib/utils";
import { useLabels } from "./locale-provider";

/*
 * A board of columns with cards you move between them.
 *
 * Pointer: press a card anywhere but a button or link and pull. A lifted copy follows the pointer,
 * a dashed slot marks where it will land, and the other cards slide aside, in its own column and
 * the one it is over. Near a column's top or bottom edge, or the board's sides, it scrolls.
 * Keyboard: focus a card, Space or Enter to lift, arrows to move (Left/Right change column),
 * Space or Enter to drop, Esc to put it back where it was. Every move is announced.
 *
 *   <Kanban columns={stages} items={deals()} onItemsChange={setDeals} getItemLabel={(d) => d.name}>
 *     {(deal) => <KanbanCardBody title={deal.name} meta={deal.value} />}
 *   </Kanban>
 *
 * The board publishes a new array only when a card is dropped, so `onItemsChange` can save it.
 */

export type KanbanColumnDef = {
  id: string;
  title: JSX.Element;
  /** Plain name for announcements when `title` is not text. */
  label?: string;
  /** Most cards the column takes; a full column refuses drops. */
  limit?: number;
  /** A small mark before the title, such as a coloured dot. */
  icon?: JSX.Element;
};

export type KanbanItemBase = { id: string; column: string };

export type KanbanMove<T> = { item: T; from: string; to: string; index: number };

export type KanbanProps<T extends KanbanItemBase> = {
  columns: KanbanColumnDef[];
  items?: T[];
  defaultItems?: T[];
  /** The whole list in its new order, after a card is dropped somewhere new. */
  onItemsChange?: (items: T[]) => void;
  /** The single move, with the card's new column and its index in it. */
  onMove?: (move: KanbanMove<T>) => void;
  /** Readable name per card, for announcements. */
  getItemLabel: (item: T) => string;
  /** A card's content. The board draws the card around it. */
  children: (item: T) => JSX.Element;
  /** Extra content under a column's cards, such as an "Add card" button. */
  columnFooter?: (column: KanbanColumnDef) => JSX.Element;
  /** Accessible name of the board. Default "Board". */
  label?: string;
  disabled?: boolean;
  class?: string;
};

const DRAG_START = 4;
const EDGE = 48;
const GLIDE_MS = 240;

type Drag = { id: string; from: string; origin: KanbanItemBase[]; dx: number; dy: number; width: number; x: number; y: number };

export function Kanban<T extends KanbanItemBase>(props: KanbanProps<T>) {
  const labels = useLabels("kanban");
  const [own, setOwn] = createSignal<T[]>(untrack(() => props.defaultItems ?? []), { ownedWrite: true });
  const items = createMemo(() => props.items ?? own());
  // While a card is in hand the board shows a draft order; dropping publishes it.
  const [draft, setDraft] = createSignal<T[] | null>(null, { ownedWrite: true });
  const shown = createMemo(() => draft() ?? items());
  const [drag, setDrag] = createSignal<Drag | null>(null, { ownedWrite: true });
  const [lifted, setLifted] = createSignal<{ id: string; origin: T[] } | null>(null, { ownedWrite: true });
  const [settling, setSettling] = createSignal<{ id: string; x: number; y: number; width: number } | null>(null, { ownedWrite: true });
  const [announcement, setAnnouncement] = createSignal("");
  const instructions = createUniqueId();
  const cards = new Map<string, HTMLElement>();
  const lists = new Map<string, HTMLElement>();
  let board!: HTMLDivElement;

  const byColumn = createMemo(() => {
    const map = new Map<string, T[]>(props.columns.map((c) => [c.id, []]));
    for (const item of shown()) map.get(item.column)?.push(item);
    return map;
  });
  const columnName = (id: string) => {
    const c = props.columns.find((x) => x.id === id);
    return c?.label ?? (typeof c?.title === "string" ? c.title : id);
  };
  const labelOf = (id: string) => {
    const item = shown().find((i) => i.id === id);
    return item ? props.getItemLabel(item) : id;
  };
  const full = (column: string, moving: string) => {
    const limit = props.columns.find((c) => c.id === column)?.limit;
    return limit !== undefined && shown().filter((i) => i.column === column && i.id !== moving).length >= limit;
  };

  /** Shows `next` as the draft, sliding every card but `still` from where it was to where it is now. */
  const applyDraft = (next: T[], still?: string) => {
    const before = new Map([...cards].filter(([, el]) => el.isConnected).map(([id, el]) => [id, el.getBoundingClientRect()]));
    setDraft(next);
    flush();
    if (reducedMotion()) return;
    for (const [id, el] of cards) {
      if (!el.isConnected) {
        cards.delete(id);
        continue;
      }
      if (id === still) continue;
      const from = before.get(id);
      if (!from) continue;
      const to = el.getBoundingClientRect();
      const dx = from.left - to.left;
      const dy = from.top - to.top;
      if (Math.abs(dx) > 0.5 || Math.abs(dy) > 0.5) el.animate([{ translate: `${dx}px ${dy}px` }, { translate: "0 0" }], { duration: GLIDE_MS, easing: "cubic-bezier(0.22, 1, 0.36, 1)" });
    }
  };

  /** The order with `id` moved to `column` at `index` (counted without the card itself). */
  const placed = (list: T[], id: string, column: string, index: number) => {
    const card = list.find((i) => i.id === id);
    if (!card) return list;
    const rest = list.filter((i) => i.id !== id);
    // Same column: keep the object, so its element (and focus) stays.
    const moved = card.column === column ? card : ({ ...card, column } as T);
    const inColumn = rest.filter((i) => i.column === column);
    const anchor = inColumn[index];
    if (anchor) rest.splice(rest.indexOf(anchor), 0, moved);
    else {
      const last = inColumn[inColumn.length - 1];
      rest.splice(last ? rest.indexOf(last) + 1 : rest.length, 0, moved);
    }
    return rest;
  };

  const where = (id: string) => {
    const card = shown().find((i) => i.id === id);
    if (!card) return null;
    return { column: card.column, index: (byColumn().get(card.column) ?? []).indexOf(card) };
  };

  /** Publishes the draft. Returns false when the card ended where it started. */
  const commit = (id: string, origin: KanbanItemBase[]) => {
    const next = draft();
    setDraft(null);
    if (!next) return false;
    const was = origin.find((i) => i.id === id);
    const now = next.find((i) => i.id === id);
    const changed = next.length !== origin.length || next.some((i, k) => i.id !== origin[k].id || i.column !== origin[k].column);
    if (!changed || !now) return false;
    if (props.items === undefined) setOwn(next);
    props.onItemsChange?.(next);
    const index = next.filter((i) => i.column === now.column).indexOf(now);
    props.onMove?.({ item: now, from: was?.column ?? now.column, to: now.column, index });
    setAnnouncement(`${labelOf(id)} dropped in ${columnName(now.column)}, position ${index + 1}`);
    return true;
  };

  /* pointer ---------------------------------------------------------------------------------- */

  let scrollFrame = 0;
  const autoScroll = () => {
    const d = drag();
    if (!d) return;
    const over = columnAt(d.x);
    const list = over ? lists.get(over) : undefined;
    if (list) {
      const r = list.getBoundingClientRect();
      if (d.y < r.top + EDGE) list.scrollTop -= Math.ceil((r.top + EDGE - d.y) / 6);
      else if (d.y > r.bottom - EDGE) list.scrollTop += Math.ceil((d.y - (r.bottom - EDGE)) / 6);
    }
    const b = board.getBoundingClientRect();
    if (d.x < b.left + EDGE) board.scrollLeft -= Math.ceil((b.left + EDGE - d.x) / 6);
    else if (d.x > b.right - EDGE) board.scrollLeft += Math.ceil((d.x - (b.right - EDGE)) / 6);
    scrollFrame = requestAnimationFrame(autoScroll);
  };

  const columnAt = (x: number) => {
    let best: string | undefined;
    let bestDistance = Infinity;
    for (const [id, el] of lists) {
      const r = el.getBoundingClientRect();
      const distance = x < r.left ? r.left - x : x > r.right ? x - r.right : 0;
      if (distance < bestDistance) {
        best = id;
        bestDistance = distance;
      }
    }
    return best;
  };

  const track = (x: number, y: number) => {
    const d = drag();
    if (!d) return;
    setDrag({ ...d, x, y });
    const column = columnAt(x);
    if (!column || full(column, d.id)) return;
    const others = (byColumn().get(column) ?? []).filter((i) => i.id !== d.id);
    const index = others.filter((i) => {
      const el = cards.get(i.id);
      if (!el) return false;
      const r = el.getBoundingClientRect();
      return r.top + r.height / 2 < y;
    }).length;
    const now = where(d.id);
    if (now && now.column === column && now.index === index) return;
    applyDraft(placed(shown(), d.id, column, index), d.id);
  };

  const press = (item: T, e: PointerEvent) => {
    if (props.disabled || e.button !== 0 || lifted() || (e.target as HTMLElement).closest("button,a,input,textarea,select,[contenteditable]")) return;
    const el = e.currentTarget as HTMLElement;
    const startX = e.clientX;
    const startY = e.clientY;
    let started = false;
    const onMove = (ev: PointerEvent) => {
      if (!started) {
        if (Math.hypot(ev.clientX - startX, ev.clientY - startY) < DRAG_START) return;
        started = true;
        const r = el.getBoundingClientRect();
        setDraft(items());
        setDrag({ id: item.id, from: item.column, origin: items(), dx: startX - r.left, dy: startY - r.top, width: r.width, x: ev.clientX, y: ev.clientY });
        document.documentElement.style.cursor = "grabbing";
        scrollFrame = requestAnimationFrame(autoScroll);
      }
      ev.preventDefault();
      track(ev.clientX, ev.clientY);
    };
    const end = (cancelled: boolean) => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onCancel);
      window.removeEventListener("keydown", onKey, true);
      if (!started) return;
      cancelAnimationFrame(scrollFrame);
      document.documentElement.style.cursor = "";
      const d = drag();
      if (!d) return;
      if (cancelled) applyDraft(d.origin as T[], d.id);
      // The lifted copy glides from the pointer into the slot, then the real card takes over.
      setSettling({ id: d.id, x: d.x - d.dx, y: d.y - d.dy, width: d.width });
      setDrag(null);
      if (cancelled) setDraft(null);
      else commit(d.id, d.origin);
      flush();
      const slot = cards.get(d.id);
      const ghost = document.querySelector<HTMLElement>(`[data-kanban-overlay="${CSS.escape(d.id)}"]`);
      if (!slot || !ghost || reducedMotion()) return setSettling(null);
      const to = slot.getBoundingClientRect();
      const anim = ghost.animate(
        [{ transform: ghost.style.transform }, { transform: `translate(${to.left}px, ${to.top}px) rotate(0deg) scale(1)` }],
        { duration: 200, easing: "cubic-bezier(0.22, 1, 0.36, 1)", fill: "forwards" },
      );
      // Clear on finish, or after a cap: animations stall in background tabs.
      const done = () => setSettling((cur) => (cur?.id === d.id ? null : cur));
      anim.finished.then(done, done);
      setTimeout(done, 320);
    };
    const onUp = () => end(false);
    const onCancel = () => end(true);
    const onKey = (ev: KeyboardEvent) => {
      if (ev.key === "Escape" && started) {
        ev.preventDefault();
        ev.stopPropagation();
        end(true);
      }
    };
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onCancel);
    window.addEventListener("keydown", onKey, true);
  };

  onCleanup(() => scrollFrame && cancelAnimationFrame(scrollFrame));

  /* keyboard ---------------------------------------------------------------------------------- */

  const focusCard = (id: string) => queueMicrotask(() => cards.get(id)?.focus({ preventScroll: false }));

  const onCardKey = (item: T, e: KeyboardEvent) => {
    if (props.disabled || drag()) return;
    const l = lifted();
    if (!l) {
      if (e.key === " " || e.key === "Enter") {
        if ((e.target as HTMLElement) !== e.currentTarget) return;
        e.preventDefault();
        setLifted({ id: item.id, origin: items() });
        setDraft(items());
        const at = where(item.id)!;
        setAnnouncement(`Lifted ${labelOf(item.id)} in ${columnName(at.column)}, position ${at.index + 1}. Arrows move it, Space drops it, Escape cancels.`);
      }
      return;
    }
    if (l.id !== item.id) return;
    const at = where(item.id);
    if (!at) return;
    const order = props.columns.map((c) => c.id);
    let column = at.column;
    let index = at.index;
    const rtl = getComputedStyle(board).direction === "rtl";
    if (e.key === "ArrowUp") index -= 1;
    else if (e.key === "ArrowDown") index += 1;
    else if (e.key === (rtl ? "ArrowRight" : "ArrowLeft") || e.key === (rtl ? "ArrowLeft" : "ArrowRight")) {
      const step = e.key === (rtl ? "ArrowRight" : "ArrowLeft") ? -1 : 1;
      let k = order.indexOf(column) + step;
      while (k >= 0 && k < order.length && full(order[k], item.id)) k += step;
      if (k < 0 || k >= order.length) return e.preventDefault();
      column = order[k];
      index = Math.min(at.index, (byColumn().get(column) ?? []).length);
    } else if (e.key === " " || e.key === "Enter") {
      e.preventDefault();
      setLifted(null);
      if (!commit(item.id, l.origin)) setAnnouncement(`${labelOf(item.id)} dropped where it started`);
      focusCard(item.id);
      return;
    } else if (e.key === "Escape") {
      e.preventDefault();
      e.stopPropagation();
      setLifted(null);
      applyDraft(l.origin);
      setDraft(null);
      setAnnouncement(`Move cancelled. ${labelOf(item.id)} is back where it was.`);
      focusCard(item.id);
      return;
    } else return;
    e.preventDefault();
    const count = (byColumn().get(column) ?? []).filter((i) => i.id !== item.id).length;
    index = Math.max(0, Math.min(index, count));
    if (column === at.column && index === at.index) return;
    applyDraft(placed(shown(), item.id, column, index));
    setAnnouncement(`${columnName(column)}, position ${index + 1} of ${count + 1}`);
    focusCard(item.id);
  };

  const overlayItem = createMemo(() => {
    const id = drag()?.id ?? settling()?.id;
    return id ? shown().find((i) => i.id === id) : undefined;
  });
  const overlayBox = () => {
    const d = drag();
    if (d) return { x: d.x - d.dx, y: d.y - d.dy, width: d.width, lifted: true };
    const s = settling();
    return s ? { x: s.x, y: s.y, width: s.width, lifted: true } : null;
  };

  return (
    <div data-slot="kanban" class={cn("relative flex min-h-0 flex-col", props.class)}>
      <p id={instructions} class="sr-only">
        {labels().instructions}
      </p>
      <div
        ref={board}
        role="group"
        aria-label={props.label ?? labels().label}
        data-slot="kanban-board"
        class="flex min-h-0 flex-1 snap-x gap-3 overflow-x-auto overscroll-x-contain pb-1"
      >
        <For each={props.columns}>
          {(column) => {
            const list = () => byColumn().get(column.id) ?? [];
            const over = () => {
              const d = drag();
              return !!d && columnAt(d.x) === column.id;
            };
            const blocked = () => {
              const id = drag()?.id ?? lifted()?.id;
              return !!id && over() && full(column.id, id);
            };
            return (
              <section
                data-slot="kanban-column"
                data-over={over() && !blocked() ? "" : undefined}
                data-blocked={blocked() ? "" : undefined}
                aria-label={columnName(column.id)}
                class="flex max-h-full w-72 shrink-0 snap-start flex-col rounded-2xl bg-well shadow-well transition-[background-color,box-shadow] duration-standard ease-ash data-over:bg-fill-active data-blocked:shadow-[inset_0_0_0_1px_var(--destructive-border)]"
              >
                <header data-slot="kanban-column-header" class="flex h-10 shrink-0 items-center gap-2 px-3 text-ui font-medium">
                  <Show when={column.icon}>
                    <span class="flex shrink-0 [&_svg]:size-3.5">{column.icon}</span>
                  </Show>
                  <span class="min-w-0 truncate">{column.title}</span>
                  <span class="ms-auto text-ui-sm text-muted-foreground tabular-nums" aria-label={labels().cardCount(list().length)}>
                    {column.limit !== undefined ? `${list().length}/${column.limit}` : list().length}
                  </span>
                </header>
                <ul
                  ref={(el) => lists.set(column.id, el)}
                  data-slot="kanban-list"
                  aria-label={labels().columnCards(columnName(column.id))}
                  class="flex min-h-16 flex-1 flex-col gap-2 overflow-y-auto overscroll-y-contain px-2 pt-0.5 pb-2"
                >
                  <For each={list()}>
                    {(item) => {
                      const placeholder = () => drag()?.id === item.id || settling()?.id === item.id;
                      const isLifted = () => lifted()?.id === item.id;
                      return (
                        <li
                          ref={(el) => cards.set(item.id, el)}
                          tabindex={props.disabled ? -1 : 0}
                          aria-roledescription={labels().movableCard}
                          aria-describedby={instructions}
                          aria-pressed={isLifted() ? "true" : undefined}
                          data-slot="kanban-card"
                          data-placeholder={placeholder() ? "" : undefined}
                          data-lifted={isLifted() ? "" : undefined}
                          class={cn(
                            "relative shrink-0 cursor-grab touch-none rounded-xl border border-border bg-surface p-3 text-ui text-card-foreground shadow-raised outline-none select-none",
                            "transition-[box-shadow,transform] duration-standard ease-ash hover:border-border-strong hover:shadow-raised-hover focus-key:focus-border",
                            "data-lifted:z-10 data-lifted:-rotate-1 data-lifted:shadow-surface motion-reduce:data-lifted:rotate-0",
                            "data-placeholder:bg-transparent data-placeholder:shadow-[inset_0_0_0_1.5px_var(--border)] data-placeholder:[&>*]:invisible",
                            props.disabled && "cursor-default",
                          )}
                          onPointerDown={(e) => press(item, e)}
                          onKeyDown={(e) => onCardKey(item, e)}
                          onBlur={(e) => {
                            // Leaving a lifted card any other way than a drop puts it down where it is.
                            const l = lifted();
                            if (l?.id === item.id && !cards.get(item.id)?.contains(e.relatedTarget as Node | null) && e.relatedTarget) {
                              setLifted(null);
                              commit(item.id, l.origin);
                            }
                          }}
                        >
                          {props.children(item)}
                        </li>
                      );
                    }}
                  </For>
                </ul>
                <Show when={props.columnFooter}>
                  <div data-slot="kanban-column-footer" class="shrink-0 px-2 pb-2">
                    {props.columnFooter!(column)}
                  </div>
                </Show>
              </section>
            );
          }}
        </For>
      </div>
      <Show when={overlayItem() && overlayBox()}>
        <Portal>
          <div
            data-kanban-overlay={overlayItem()!.id}
            data-slot="kanban-overlay"
            aria-hidden="true"
            class="pointer-events-none fixed top-0 left-0 z-70 rounded-xl bg-card p-3 text-ui text-card-foreground shadow-surface"
            style={{
              width: `${overlayBox()!.width}px`,
              transform: `translate(${overlayBox()!.x}px, ${overlayBox()!.y}px) ${reducedMotion() ? "" : "rotate(-1.5deg) scale(1.02)"}`,
            }}
          >
            {props.children(overlayItem()!)}
          </div>
        </Portal>
      </Show>
      <p aria-live="assertive" aria-atomic="true" class="sr-only">
        {announcement()}
      </p>
    </div>
  );
}

/** A ready-made card body: title, an optional line of meta, and tags or people along the bottom. */
export function KanbanCardBody(props: { title: JSX.Element; description?: JSX.Element; meta?: JSX.Element; footer?: JSX.Element; class?: string }) {
  return (
    <div data-slot="kanban-card-body" class={cn("flex flex-col gap-1.5", props.class)}>
      <div class="font-medium leading-snug text-pretty">{props.title}</div>
      <Show when={props.description}>
        <div class="text-ui-sm leading-snug text-muted-foreground">{props.description}</div>
      </Show>
      <Show when={props.meta || props.footer}>
        <div class="mt-0.5 flex items-center gap-2 text-ui-sm text-muted-foreground">
          {props.footer}
          <Show when={props.meta}>
            <span class="ms-auto tabular-nums">{props.meta}</span>
          </Show>
        </div>
      </Show>
    </div>
  );
}
