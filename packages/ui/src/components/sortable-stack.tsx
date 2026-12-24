import type { JSX } from "@solidjs/web";
import { For, createContext, flush, onCleanup, createMemo, createSignal, createUniqueId, omit, untrack, useContext, type Accessor } from "solid-js";
import { animate } from "motion";
import { GripVerticalIcon, UndoIcon } from "../icons";
import { DURATION, EASE_OUT, reducedMotion } from "../lib/motion";
import { cn } from "../lib/utils";
import { useLabels } from "./locale-provider";

/*
 * A drag-to-reorder stack. Rows move only from their handle, so the content stays clickable and
 * the page still scrolls on touch. Keyboard: focus a handle, Up/Down to move, Home/End to send to
 * an edge. The last move can be undone.
 *
 *   <SortableStack items={tasks()} onItemsChange={setTasks} getItemLabel={(t) => t.title}>
 *     {(task) => (
 *       <SortableStackItem id={task.id}>
 *         <SortableStackHandle />
 *         <SortableStackContent>{task.title}</SortableStackContent>
 *       </SortableStackItem>
 *     )}
 *   </SortableStack>
 *
 * Under reduced motion rows jump to their new place.
 */

type Move = -1 | 1 | "first" | "last";

type StackContextValue = {
  ids: Accessor<string[]>;
  labelOf: (id: string) => string;
  disabled: () => boolean;
  instructionsId: string;
  canUndo: Accessor<boolean>;
  move: (id: string, by: Move) => void;
  undo: () => void;
  register: (id: string, el: HTMLElement) => void;
  unregister: (id: string, el: HTMLElement) => void;
  drag: (id: string, el: HTMLElement, event: PointerEvent, setDragging: (on: boolean) => void) => void;
};

const StackContext = createContext<StackContextValue | null>(null);
const ItemContext = createContext<{ id: string; dragging: Accessor<boolean>; start: (e: PointerEvent) => void } | null>(null);

function useStack(part: string) {
  const ctx = useContext(StackContext);
  if (!ctx) throw new Error(`${part} must be used inside <SortableStack>.`);
  return ctx;
}

/** The order and actions, for custom controls (e.g. a "Move to top" menu item). */
export function useSortableStack() {
  const s = useStack("useSortableStack");
  return { ids: s.ids, disabled: s.disabled, canUndo: s.canUndo, moveItem: s.move, undo: s.undo };
}

export type SortableStackProps<T extends { id: string }> = {
  items?: T[];
  defaultItems?: T[];
  onItemsChange?: (items: T[]) => void;
  /** A readable name per row, used in screen-reader announcements. */
  getItemLabel: (item: T) => string;
  /** One row, rendered for each item in the current order. */
  children: (item: T) => JSX.Element;
  /** Accessible name of the list. Default "Sortable list". */
  label?: string;
  disabled?: boolean;
  /** Render the Undo pill under the list. Default true. */
  showUndo?: boolean;
  /** Extra content under the list, inside the stack's context (a custom Undo, counters…). */
  footer?: JSX.Element;
  class?: string;
};

export function SortableStack<T extends { id: string }>(props: SortableStackProps<T>) {
  const words = useLabels("sortableStack");
  const [internal, setInternal] = createSignal<T[]>(untrack(() => props.defaultItems ?? []));
  const items = createMemo(() => props.items ?? internal());
  const ids = createMemo(() => items().map((i) => i.id));
  const labels = createMemo(() => new Map(items().map((i) => [i.id, props.getItemLabel(i)])));
  const [previous, setPrevious] = createSignal<string[] | null>(null);
  const [announcement, setAnnouncement] = createSignal("");
  const instructionsId = createUniqueId();
  const elements = new Map<string, HTMLElement>();
  let root!: HTMLDivElement;

  const publish = (next: T[]) => {
    if (props.items === undefined) setInternal(next);
    props.onItemsChange?.(next);
  };

  /** Applies an order, animating every row but `still` from its old place to its new one. */
  const reorder = (nextIds: string[], still?: string) => {
    const byId = new Map(items().map((i) => [i.id, i]));
    const next = nextIds.map((id) => byId.get(id)).filter((i): i is T => !!i);
    if (next.length !== items().length) return;
    const before = new Map([...elements].map(([id, el]) => [id, el.getBoundingClientRect().top]));
    publish(next);
    // Apply the new order to the DOM now, so the rows can be measured in their new places.
    flush();
    if (reducedMotion()) return;
    {
      for (const [id, el] of elements) {
        if (id === still) continue;
        const delta = (before.get(id) ?? 0) - el.getBoundingClientRect().top;
        if (Math.abs(delta) > 0.5) animate(el, { y: [delta, 0] }, { duration: DURATION.standard, ease: EASE_OUT });
      }
    }
  };

  const announce = (id: string) => {
    const index = ids().indexOf(id);
    const label = labels().get(id);
    if (label) setAnnouncement(`${label}, position ${index + 1} of ${ids().length}`);
  };

  const focusHandle = (id: string | null | undefined) =>
    id && queueMicrotask(() => root.querySelector<HTMLElement>(`[data-sortable-handle="${CSS.escape(id)}"]`)?.focus({ preventScroll: true }));

  const move = (id: string, by: Move) => {
    const cur = ids();
    const from = cur.indexOf(id);
    const to = by === "first" ? 0 : by === "last" ? cur.length - 1 : from + by;
    if (props.disabled || from < 0 || to < 0 || to >= cur.length || to === from) return;
    const next = [...cur];
    next.splice(from, 1);
    next.splice(to, 0, id);
    setPrevious(cur);
    reorder(next);
    announce(id);
    focusHandle(id);
  };

  // Undo is only valid while the same set of rows is present and the order differs.
  const canUndo = createMemo(() => {
    const p = previous();
    const cur = ids();
    return !!p && p.length === cur.length && p.every((id) => cur.includes(id)) && p.some((id, i) => id !== cur[i]);
  });
  const undo = () => {
    const p = previous();
    if (!canUndo() || !p || props.disabled) return;
    const moved = p.find((id, i) => id !== ids()[i]);
    reorder(p);
    setPrevious(null);
    setAnnouncement("Previous order restored");
    focusHandle(moved);
  };

  const drag: StackContextValue["drag"] = (id, el, event, setDragging) => {
    if (props.disabled) return;
    const start = ids();
    const startY = event.clientY;
    const originTop = el.offsetTop;
    const height = el.offsetHeight;
    let dy = 0;
    setDragging(true);
    const place = () => (el.style.transform = `translateY(${dy - (el.offsetTop - originTop)}px)`);
    const onMove = (e: PointerEvent) => {
      dy = e.clientY - startY;
      // Where the dragged row's centre now sits among the other rows' centres.
      const center = originTop + dy + height / 2;
      const others = ids().filter((other) => other !== id);
      const index = others.filter((other) => {
        const o = elements.get(other);
        return o ? o.offsetTop + o.offsetHeight / 2 < center : false;
      }).length;
      if (ids().indexOf(id) !== index) {
        const next = [...others];
        next.splice(index, 0, id);
        reorder(next, id);
      }
      place();
    };
    const onUp = () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
      const from = dy - (el.offsetTop - originTop);
      el.style.transform = "";
      if (!reducedMotion() && Math.abs(from) > 0.5) animate(el, { y: [from, 0] }, { duration: DURATION.standard, ease: EASE_OUT });
      setDragging(false);
      if (start.some((sid, i) => sid !== ids()[i])) {
        setPrevious(start);
        announce(id);
      }
    };
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);
  };

  const ctx: StackContextValue = {
    ids,
    labelOf: (id) => labels().get(id) ?? id,
    disabled: () => !!props.disabled,
    instructionsId,
    canUndo,
    move,
    undo,
    register: (id, el) => elements.set(id, el),
    unregister: (id, el) => elements.get(id) === el && elements.delete(id),
    drag,
  };

  return (
    <StackContext value={ctx}>
      <div ref={root} data-slot="sortable-stack" class={cn("flex w-full flex-col gap-2", props.class)}>
        <p id={instructionsId} class="sr-only">
          {words().instructions}
        </p>
        <ul aria-label={props.label ?? words().label} data-slot="sortable-stack-list" class="relative flex flex-col gap-2">
          <For each={items()}>{(item) => props.children(item)}</For>
        </ul>
        {props.showUndo !== false && <SortableStackUndo />}
        {props.footer}
        <p aria-live="polite" aria-atomic="true" class="sr-only">
          {announcement()}
        </p>
      </div>
    </StackContext>
  );
}

/** One row. Pass the item's id and place a SortableStackHandle inside. */
export function SortableStackItem(props: JSX.HTMLAttributes<HTMLLIElement> & { id: string }) {
  const rest = omit(props, "id", "class", "children");
  const stack = useStack("SortableStackItem");
  const [dragging, setDragging] = createSignal(false);
  let el!: HTMLLIElement;
  onCleanup(() => el && stack.unregister(props.id, el));
  return (
    <ItemContext value={{ id: props.id, dragging, start: (e) => stack.drag(props.id, el, e, setDragging) }}>
      <li
        ref={(node) => {
          el = node;
          stack.register(props.id, node);
        }}
        data-slot="sortable-stack-item"
        data-dragging={dragging() ? "" : undefined}
        class={cn(
          "relative flex items-center gap-2 rounded-2xl border border-border bg-card py-2 ps-1.5 pe-3 text-ui text-card-foreground shadow-raised transition-shadow duration-standard ease-ash select-none",
          "data-dragging:z-10 data-dragging:shadow-surface",
          props.class,
        )}
        {...rest}
      >
        {props.children}
      </li>
    </ItemContext>
  );
}

/** The grip that starts a drag and owns keyboard reordering. */
export function SortableStackHandle(props: JSX.ButtonHTMLAttributes<HTMLButtonElement>) {
  const words = useLabels("sortableStack");
  const rest = omit(props, "class", "children", "onPointerDown", "onKeyDown", "aria-label");
  const item = useContext(ItemContext);
  const stack = useStack("SortableStackHandle");
  if (!item) throw new Error("SortableStackHandle must be used inside <SortableStackItem>.");
  const index = () => stack.ids().indexOf(item.id);
  return (
    <button
      type="button"
      data-slot="sortable-stack-handle"
      data-sortable-handle={item.id}
      aria-describedby={stack.instructionsId}
      aria-label={props["aria-label"] ?? words().reorder(stack.labelOf(item.id), index() + 1, stack.ids().length)}
      disabled={stack.disabled()}
      onPointerDown={(e) => {
        if (typeof props.onPointerDown === "function") (props.onPointerDown as (e: PointerEvent) => void)(e);
        if (e.defaultPrevented || stack.disabled() || (e.pointerType === "mouse" && e.button !== 0)) return;
        e.preventDefault(); // keep text from being selected mid-drag
        item.start(e);
      }}
      onKeyDown={(e) => {
        if (typeof props.onKeyDown === "function") (props.onKeyDown as (e: KeyboardEvent) => void)(e);
        if (e.defaultPrevented) return;
        const by: Record<string, Move> = { ArrowUp: -1, ArrowDown: 1, Home: "first", End: "last" };
        const m = by[e.key];
        if (m === undefined) return;
        e.preventDefault();
        stack.move(item.id, m);
      }}
      class={cn(
        "inline-flex h-8 w-6 shrink-0 cursor-grab touch-none items-center justify-center rounded-lg text-muted-foreground outline-none hover:bg-muted hover:text-foreground focus-key:focus-border active:cursor-grabbing disabled:cursor-not-allowed disabled:opacity-40",
        item.dragging() && "cursor-grabbing bg-muted text-foreground",
        props.class,
      )}
      {...rest}
    >
      {props.children ?? <GripVerticalIcon class="size-4" />}
    </button>
  );
}

export function SortableStackContent(props: JSX.HTMLAttributes<HTMLDivElement>) {
  const rest = omit(props, "class");
  return <div data-slot="sortable-stack-content" class={cn("flex min-w-0 flex-1 items-center gap-3", props.class)} {...rest} />;
}

/** Restores the order from before the last move. Hidden until there is something to undo. */
export function SortableStackUndo(props: JSX.ButtonHTMLAttributes<HTMLButtonElement>) {
  const words = useLabels("sortableStack");
  const rest = omit(props, "class", "children", "onClick");
  const stack = useStack("SortableStackUndo");
  return (
    <button
      type="button"
      data-slot="sortable-stack-undo"
      data-visible={stack.canUndo() ? "" : undefined}
      disabled={!stack.canUndo() || stack.disabled()}
      aria-hidden={stack.canUndo() ? undefined : "true"}
      tabindex={stack.canUndo() ? undefined : -1}
      onClick={(e) => {
        if (typeof props.onClick === "function") (props.onClick as (e: MouseEvent) => void)(e);
        if (!e.defaultPrevented) stack.undo();
      }}
      class={cn(
        "inline-flex h-8 cursor-pointer items-center gap-1.5 self-start rounded-lg bg-card px-2.5 text-ui-sm font-medium text-secondary-foreground shadow-raised outline-none hover:bg-accent hover:border-border-strong hover:shadow-raised-hover focus-key:focus-border",
        "pointer-events-none translate-y-1 opacity-0 transition-[opacity,translate,box-shadow,background-color] duration-standard ease-ash data-visible:pointer-events-auto data-visible:translate-y-0 data-visible:opacity-100 motion-reduce:transition-opacity",
        props.class,
      )}
      {...rest}
    >
      {props.children ?? (
        <>
          <UndoIcon class="size-3.5 rtl:-scale-x-100" />
          {words().undo}
        </>
      )}
    </button>
  );
}
