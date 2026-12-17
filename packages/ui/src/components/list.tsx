import type { JSX } from "@solidjs/web";
import { For, Show, createMemo, createSignal, createUniqueId, omit, untrack } from "solid-js";
import { cn } from "../lib/utils";
import { VirtualItems, type VirtualSource } from "../lib/virtual-items";

/*
 * List: rows rendered from data, usually Items. Past 100 rows only the rows in view render, in
 * the List's own scroll (give it a height and `overflow-y-auto`) or the nearest scrolling ancestor.
 *
 *   <List items={people} itemKey={(p) => p.id} aria-label="Members" class="h-80 overflow-y-auto">
 *     {(person) => <Item>…</Item>}
 *   </List>
 *
 * With `selectionMode` or `onAction` it is a listbox: one tab stop, the arrow keys move a
 * highlight, Enter or Space selects (or runs `onAction`), and the pointer highlights what it
 * rests on. Without either it is a plain list and its rows keep their own controls.
 */

export const LIST_VIRTUAL_THRESHOLD = 100;

export type ListItemState = {
  /** Highlighted by the keyboard or the pointer. */
  active: () => boolean;
  selected: () => boolean;
  disabled: () => boolean;
};

export type ListProps<T> = Omit<JSX.HTMLAttributes<HTMLDivElement>, "children" | "onChange"> & {
  items: readonly T[];
  /** A stable, unique key per item: what selection and `onAction` report. */
  itemKey: (item: T) => string;
  children: (item: T, state: ListItemState) => JSX.Element;
  /** `single` or `multiple` makes the rows selectable. Default `none`. */
  selectionMode?: "none" | "single" | "multiple";
  /** Selected keys (controlled). */
  selected?: readonly string[];
  defaultSelected?: readonly string[];
  onSelectedChange?: (keys: string[]) => void;
  /** Runs on Enter or a click on a row: open it, go to it. */
  onAction?: (key: string, item: T) => void;
  /** Rows the keyboard skips and the pointer can't pick. */
  itemDisabled?: (item: T) => boolean;
  /** Wrap from the last row to the first. Default false. */
  loop?: boolean;
  /** Shown when there are no items. */
  empty?: JSX.Element;
  /** Render only the rows in view. Default: on past 100 items. */
  virtualized?: boolean;
  /** Row height before measuring, in px. Default 48 (an Item with a description). */
  estimateSize?: number;
};

const PAGE = 10;

export function List<T>(props: ListProps<T>) {
  const rest = omit(
    props,
    "items", "itemKey", "children", "selectionMode", "selected", "defaultSelected", "onSelectedChange", "onAction",
    "itemDisabled", "loop", "empty", "virtualized", "estimateSize", "class", "onKeyDown", "onFocus", "onBlur", "onPointerEnter", "onPointerLeave",
  );
  const base = createUniqueId();
  const idOf = (key: string) => `${base}-${encodeURIComponent(key)}`;

  const mode = () => props.selectionMode ?? "none";
  const navigable = () => mode() !== "none" || !!props.onAction;

  const [own, setOwn] = createSignal<readonly string[]>(untrack(() => props.defaultSelected ?? []));
  const selected = createMemo(() => new Set(props.selected ?? own()));
  const setSelected = (keys: string[]) => {
    setOwn(keys);
    props.onSelectedChange?.(keys);
  };

  const [active, setActive] = createSignal<string | undefined>();
  const [focused, setFocused] = createSignal(false);
  const [pointerIn, setPointerIn] = createSignal(false);
  // The highlight shows while the list has focus or the pointer is over it.
  const showActive = () => navigable() && (focused() || pointerIn());

  const keys = createMemo(() => props.items.map((item) => props.itemKey(item)));
  const byKey = createMemo(() => new Map(props.items.map((item, i) => [keys()[i], item] as const)));
  const isDisabled = (key: string) => {
    const item = byKey().get(key);
    return item !== undefined && !!props.itemDisabled?.(item);
  };
  const enabled = createMemo(() => keys().filter((key) => !isDisabled(key)));

  const virtualized = () => props.virtualized ?? props.items.length > LIST_VIRTUAL_THRESHOLD;
  let root!: HTMLDivElement;
  let source: VirtualSource | undefined;
  /** Scrolls the row for `key` into view; a virtual row renders as it arrives. */
  const reveal = (key: string) => {
    if (source && virtualized()) return source.reveal(key);
    root.querySelector<HTMLElement>(`#${CSS.escape(idOf(key))}`)?.scrollIntoView({ block: "nearest" });
  };
  const moveTo = (key: string | undefined) => {
    if (key === undefined) return;
    setActive(key);
    reveal(key);
  };

  /** Selects the row: replaces the selection, or toggles it in a multiple list. */
  const choose = (key: string) => {
    if (mode() === "single") setSelected([key]);
    else if (mode() === "multiple") {
      const now = selected();
      setSelected(now.has(key) ? [...now].filter((k) => k !== key) : [...now, key]);
    }
  };
  /** A click or Enter: select, then run the action. */
  const pick = (key: string) => {
    if (isDisabled(key)) return;
    choose(key);
    const item = byKey().get(key);
    if (item !== undefined) props.onAction?.(key, item);
  };

  const onKeyDown = (e: KeyboardEvent) => {
    (props.onKeyDown as ((e: KeyboardEvent) => void) | undefined)?.(e);
    if (e.defaultPrevented || !navigable() || e.target !== root) return;
    const list = enabled();
    if (!list.length) return;
    const i = list.indexOf(active() ?? "");
    const step = (delta: number) => {
      if (i === -1) return list[delta > 0 ? 0 : list.length - 1];
      const next = i + delta;
      if (props.loop) return list[(next + list.length) % list.length];
      return list[Math.max(0, Math.min(list.length - 1, next))];
    };
    let handled = true;
    switch (e.key) {
      case "ArrowDown":
        moveTo(step(1));
        break;
      case "ArrowUp":
        moveTo(step(-1));
        break;
      case "PageDown":
        moveTo(i === -1 ? list[0] : list[Math.min(list.length - 1, i + PAGE)]);
        break;
      case "PageUp":
        moveTo(i === -1 ? list[0] : list[Math.max(0, i - PAGE)]);
        break;
      case "Home":
        moveTo(list[0]);
        break;
      case "End":
        moveTo(list[list.length - 1]);
        break;
      case "Enter": {
        const key = active();
        if (key === undefined) handled = false;
        else pick(key);
        break;
      }
      case " ": {
        // Space only selects; Enter selects and runs the action.
        const key = active();
        if (key === undefined || mode() === "none") handled = false;
        else if (!isDisabled(key)) choose(key);
        break;
      }
      case "a":
        if (mode() === "multiple" && (e.metaKey || e.ctrlKey)) {
          const all = enabled();
          setSelected(selected().size >= all.length ? [] : [...all]);
        } else handled = false;
        break;
      default:
        handled = false;
    }
    if (handled) e.preventDefault();
  };

  const onFocus = (e: FocusEvent) => {
    (props.onFocus as ((e: FocusEvent) => void) | undefined)?.(e);
    if (e.target !== root) return;
    setFocused(true);
    // Start on the highlight left behind, else the first selected row, else the first row.
    const list = enabled();
    const current = active();
    if (current !== undefined && list.includes(current)) return;
    const first = list.find((key) => selected().has(key)) ?? list[0];
    if (first !== undefined) {
      setActive(first);
      // Only scroll for the keyboard: a click already shows the row it lands on.
      if (root.matches(":focus-visible")) reveal(first);
    }
  };

  const Row = (rowProps: { item: T }) => {
    const key = () => props.itemKey(rowProps.item);
    const state: ListItemState = {
      active: () => showActive() && active() === key(),
      selected: () => selected().has(key()),
      disabled: () => isDisabled(key()),
    };
    return (
      <div
        id={idOf(key())}
        data-slot="list-item"
        data-key={key()}
        role={navigable() ? "option" : "listitem"}
        aria-selected={mode() !== "none" ? (state.selected() ? "true" : "false") : undefined}
        aria-disabled={state.disabled() ? "true" : undefined}
        data-active={state.active() ? "" : undefined}
        data-selected={state.selected() ? "" : undefined}
        data-disabled={state.disabled() ? "" : undefined}
        // 1px above and below keeps 2px between rows' fills. Padding, not a gap: a virtual list
        // measures each row's own box.
        class={cn("group/row py-px outline-none", navigable() && "cursor-pointer data-disabled:cursor-default data-disabled:opacity-64")}
        onPointerMove={() => navigable() && !state.disabled() && active() !== key() && setActive(key())}
        onClick={() => {
          if (!navigable() || state.disabled()) return;
          setActive(key());
          pick(key());
        }}
      >
        <div
          data-slot="list-item-surface"
          class={cn(
            "rounded-control",
            navigable() &&
              "transition-colors duration-instant group-data-selected/row:bg-foreground/6 group-data-active/row:bg-foreground/6 group-data-active/row:group-data-selected/row:bg-foreground/10 group-focus-visible/list:group-data-active/row:bg-focus-highlight",
          )}
        >
          {props.children(rowProps.item, state)}
        </div>
      </div>
    );
  };

  return (
    <div
      ref={root}
      data-slot="list"
      role={navigable() ? "listbox" : "list"}
      tabindex={navigable() ? 0 : undefined}
      aria-multiselectable={mode() === "multiple" ? "true" : undefined}
      aria-activedescendant={navigable() && focused() && active() !== undefined ? idOf(active()!) : undefined}
      // The highlighted row shows keyboard focus; the list itself draws none.
      class={cn("group/list flex min-w-0 flex-col outline-none focus-key:shadow-none", props.class)}
      onKeyDown={onKeyDown}
      onFocus={onFocus}
      onBlur={(e: FocusEvent) => {
        (props.onBlur as ((e: FocusEvent) => void) | undefined)?.(e);
        if (e.target === root) setFocused(false);
      }}
      onPointerEnter={(e: PointerEvent) => {
        (props.onPointerEnter as ((e: PointerEvent) => void) | undefined)?.(e);
        setPointerIn(true);
      }}
      onPointerLeave={(e: PointerEvent) => {
        (props.onPointerLeave as ((e: PointerEvent) => void) | undefined)?.(e);
        setPointerIn(false);
      }}
      {...rest}
    >
      <Show
        when={props.items.length}
        fallback={
          <Show when={props.empty}>
            <div data-slot="list-empty" role="presentation" class="px-3 py-6 text-center text-ui text-muted-foreground">
              {props.empty}
            </div>
          </Show>
        }
      >
        <Show when={virtualized()} fallback={<For each={props.items}>{(item) => <Row item={item} />}</For>}>
          <VirtualItems
            items={props.items}
            value={(item) => props.itemKey(item)}
            disabled={props.itemDisabled}
            estimateSize={props.estimateSize ?? 48}
            rowSelector={(key) => `[data-slot="list-item"][data-key="${key}"]`}
            register={(s) => {
              source = s;
              return () => (source = undefined);
            }}
            class="flex min-w-0 flex-col"
          >
            {(item) => <Row item={item} />}
          </VirtualItems>
        </Show>
      </Show>
    </div>
  );
}
