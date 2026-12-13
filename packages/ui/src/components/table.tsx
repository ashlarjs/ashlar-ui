import type { JSX } from "@solidjs/web";
import { createEffect, createMemo, createSignal, createUniqueId, flush, For, onSettled, Show, untrack } from "solid-js";
import { ArrowDownIcon, ArrowUpIcon, ChevronsUpDownIcon, GripVerticalIcon } from "../icons";
import { reducedMotion } from "../lib/motion";
import { cn } from "../lib/utils";
import { createVirtualizer, defaultRangeExtractor } from "../lib/virtual";
import { Checkbox } from "./checkbox";
import { Spinner } from "./spinner";

/*
 * Virtualized data table: 10k+ rows render only what is on screen. Headers sort on click
 * (asc → desc → off), drag to reorder (Alt+←/→ from the keyboard) and resize from their end edge;
 * an optional checkbox lane selects rows, with Shift-click or Shift-drag for ranges. Supports
 * columns pinned to either edge and smooth layout transitions. TableEditable and TableAsync build on it.
 *
 *   <Table aria-label="Invoices" data={invoices} columns={columns} getRowId={(r) => r.id} height={320} />
 */

export type SortDirection = "asc" | "desc";
export type SortState = { key: string; direction: SortDirection } | null;
export type TableVariant = "surface" | "plain";
export type TableSize = "default" | "sm";

export type TableColumn<T> = {
  /** Stable key. Also the property read from the row when there is no `accessor`. */
  key: string;
  header: JSX.Element;
  /** Width in px (default 160). */
  width?: number;
  /** Floor for resizing, in px. Falls back to the table's `minColumnWidth`. */
  minWidth?: number;
  /** Soak up leftover width when the table is wider than its columns (until resized). */
  grow?: boolean;
  align?: "left" | "center" | "right";
  sortable?: boolean;
  /** Opt this column out of resizing when the table is `resizable`. */
  resizable?: boolean;
  /** Keep this column at the start or end edge when scrolling sideways. */
  pinned?: "start" | "end";
  /** Raw value for the cell, sorting and default rendering. Defaults to `row[key]`. */
  accessor?: (row: T) => unknown;
  /** Value used for sorting when it differs from the accessor. */
  sortValue?: (row: T) => string | number | null | undefined;
  /** Custom cell content. */
  cell?: (row: T, ctx: TableCellContext<T>) => JSX.Element;
  class?: string;
  headerClass?: string;
};

export type TableRowContext<T> = {
  row: T;
  rowId: string;
  /** Position in the rendered (sorted) order. */
  rowIndex: number;
  /** Position in the `data` array. */
  dataIndex: number;
  selected: boolean;
};

export type TableCellContext<T> = TableRowContext<T> & {
  column: TableColumn<T>;
  colIndex: number;
  value: unknown;
};

type LabelEvent<E extends Event> = E & { currentTarget: HTMLElement; target: Element };

/** Spread onto your own header label to keep sort-on-click and drag-to-reorder. */
export type TableHeaderLabelProps = {
  onPointerDown: (e: LabelEvent<PointerEvent>) => void;
  onPointerMove: (e: LabelEvent<PointerEvent>) => void;
  onPointerUp: (e: LabelEvent<PointerEvent>) => void;
  onPointerCancel: (e: LabelEvent<PointerEvent>) => void;
  onKeyDown: (e: LabelEvent<KeyboardEvent>) => void;
  onClick: (e: LabelEvent<MouseEvent>) => void;
  "data-dragging": "true" | "false";
  "data-reorderable": "true" | "false";
};

export type TableHeaderContext<T> = {
  column: TableColumn<T>;
  colIndex: number;
  sort: SortDirection | null;
  labelProps: TableHeaderLabelProps;
};

export type TableHandle = {
  scrollToIndex: (index: number, options?: { align?: "start" | "center" | "end" | "auto"; behavior?: "auto" | "smooth" }) => void;
  scrollToTop: (behavior?: ScrollBehavior) => void;
  /** The scroll viewport. */
  element: () => HTMLDivElement | undefined;
};

export type TableLabels = {
  noRows: string;
  loadingRows: string;
  loadingMore: string;
  selectAllRows: string;
  deselectAllRows: string;
  selectRow: (row: number) => string;
  resizeColumn: (name: string) => string;
  reorderHint: string;
  sortedBy: (column: string, direction: SortDirection) => string;
  sortingRemoved: string;
  reorderRow: (row: number) => string;
  rowMoved: (position: number, total: number) => string;
  /** Read after a row's name when `onRowClick` is set. */
  openRowHint: string;
};

export const TABLE_LABELS: TableLabels = {
  noRows: "No rows",
  loadingRows: "Loading rows",
  loadingMore: "Loading more…",
  selectAllRows: "Select all rows",
  deselectAllRows: "Deselect all rows",
  selectRow: (n) => `Select row ${n}`,
  resizeColumn: (name) => `Resize ${name} column`,
  reorderHint: "Alt plus arrow keys moves the column",
  sortedBy: (column, direction) => `Sorted by ${column}, ${direction === "desc" ? "descending" : "ascending"}`,
  sortingRemoved: "Sorting removed",
  reorderRow: (n) => `Move row ${n}. Up and Down arrow keys move it.`,
  rowMoved: (position, total) => `Row moved to position ${position} of ${total}`,
  openRowHint: "Press Enter to open",
};

export type TableProps<T> = {
  data: readonly T[];
  columns: readonly TableColumn<T>[];
  /** Stable id per row; keeps selection and animation correct across sorts. Defaults to the index. */
  getRowId?: (row: T, index: number) => string;
  "aria-label"?: string;
  /** "grid" for interactive cells (spreadsheet-style), "table" otherwise. */
  role?: "table" | "grid";

  selectable?: boolean;
  selectedRowIds?: readonly string[];
  defaultSelectedRowIds?: readonly string[];
  onSelectionChange?: (ids: string[]) => void;
  /** Drag across row checkboxes with Shift held to select or clear a range (default true). */
  swipeSelect?: boolean;

  sort?: SortState;
  defaultSort?: SortState;
  onSortChange?: (sort: SortState) => void;
  /** Keep rows in the order given: a header click only reports the new sort (server-sorted or grouped data). */
  manualSorting?: boolean;

  resizable?: boolean;
  minColumnWidth?: number;
  onColumnResize?: (key: string, width: number) => void;

  reorderable?: boolean;
  columnOrder?: readonly string[];
  defaultColumnOrder?: readonly string[];
  onColumnOrderChange?: (keys: string[]) => void;

  /**
   * Rows drag by a grip in a leading lane, or move with Up/Down on the focused grip. Needs
   * `getRowId`, and is off while a sort is active (the shown order is then not the data's).
   */
  rowReorderable?: boolean;
  /** A row was dropped at a new place: reorder `data` to match. Indices are into `data`. */
  onRowReorder?: (move: { rowId: string; from: number; to: number }) => void;

  rowHeight?: number;
  headerHeight?: number;
  /** Viewport height in px (default 440). */
  height?: number;
  overscan?: number;
  size?: TableSize;

  /** Fetching: skeleton rows when there is no data yet, a loading footer otherwise; pauses `onEndReached`. */
  loading?: boolean;
  skeletonRows?: number;
  onEndReached?: () => void;
  /** How many rows from the end `onEndReached` fires. */
  endReachedThreshold?: number;
  /** A band under the last row (load more, add row, end of list). */
  footer?: JSX.Element;
  emptyState?: JSX.Element;

  /** Wrap or replace any cell; `content` is what the table would have rendered. */
  renderCell?: (ctx: TableCellContext<T> & { content: JSX.Element }) => JSX.Element;
  /** Replace a header label; spread `labelProps` onto your element. */
  renderHeader?: (ctx: TableHeaderContext<T>) => JSX.Element;
  /** Extra content inside a header cell, e.g. a column menu. */
  headerAccessory?: (ctx: TableHeaderContext<T>) => JSX.Element;
  /** Leading lane before the checkbox, e.g. row handles. */
  gutter?: { width: number; header?: JSX.Element; cell: (ctx: TableRowContext<T>) => JSX.Element };
  /**
   * A row was clicked, or activated with Enter or Space. Setting it makes rows focusable: one row is
   * in the Tab order, and Up, Down, Home, End, Page Up and Page Down move between rows.
   */
  onRowClick?(ctx: TableRowContext<T>, event: MouseEvent | KeyboardEvent): void;
  /** Accessible name of a row, e.g. the record's title. Without it a row is named by its cells. */
  rowLabel?: (ctx: TableRowContext<T>) => string;
  rowClass?: (ctx: TableRowContext<T>) => string | undefined;
  /** Slide rows and columns into new positions on insert, delete, sort and reorder (default true). */
  animateLayout?: boolean;
  /** `surface` (default): tinted header band. `plain`: header and body share the card surface. */
  variant?: TableVariant;
  /** Screen-reader words; English by default. */
  labels?: Partial<TableLabels>;
  class?: string;
  ref?: TableHandle | ((handle: TableHandle) => void);
};

/* -------------------------------------------------------------------------- */
/*                                   Helpers                                  */
/* -------------------------------------------------------------------------- */

const EASE = "cubic-bezier(0.22,1,0.36,1)";
const MOVE = "transition-[transform,width,background-color,box-shadow] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]";
const SELECT_WIDTH = 44;
const DEFAULT_COLUMN_WIDTH = 160;
const DRAG_THRESHOLD = 4;

/** A hairline on the inner side of the first end-pinned column, while content runs under it. */
const pinnedEndEdgeClass =
  "in-data-scrolled-end:shadow-[inset_1px_0_0_var(--border)] rtl:in-data-scrolled-end:shadow-[inset_-1px_0_0_var(--border)]";

/** A hairline on the inner side of the last start-pinned column, while content runs under it. */
const pinnedEdgeClass =
  "in-data-scrolled-start:shadow-[inset_-1px_0_0_var(--border)] rtl:in-data-scrolled-start:shadow-[inset_1px_0_0_var(--border)]";

const collator = new Intl.Collator(undefined, { numeric: true, sensitivity: "base" });

const px = (n: number) => `${n}px`;

function readValue<T>(row: T, column: TableColumn<T>): unknown {
  if (column.accessor) return column.accessor(row);
  return (row as Record<string, unknown>)[column.key];
}

function formatValue(value: unknown): JSX.Element {
  if (value == null) return "";
  // Locale-free defaults; format in `cell` for anything nicer.
  if (typeof value === "number") return String(value);
  if (value instanceof Date) return value.toISOString().slice(0, 10);
  if (typeof value === "string" || value instanceof Node) return value as JSX.Element;
  return String(value);
}

export function compareTableValues(a: unknown, b: unknown) {
  if (a == null && b == null) return 0;
  if (a == null) return 1;
  if (b == null) return -1;
  if (typeof a === "number" && typeof b === "number") return a - b;
  if (a instanceof Date && b instanceof Date) return a.getTime() - b.getTime();
  return collator.compare(String(a), String(b));
}

function alignClass(align: TableColumn<unknown>["align"]) {
  return align === "right" ? "justify-end text-end" : align === "center" ? "justify-center text-center" : "justify-start text-start";
}

function moveItem<V>(list: readonly V[], from: number, to: number) {
  const next = list.slice();
  const [item] = next.splice(from, 1);
  next.splice(to, 0, item);
  return next;
}

/**
 * Controlled-or-uncontrolled state: `value()` wins while it is not `undefined`. The default must
 * not be a function (Solid would read it as a derived signal).
 */
export function createControllableState<V>(value: () => V | undefined, defaultValue: V, onChange?: (next: V) => void) {
  const [inner, setInner] = createSignal<V>(defaultValue as Exclude<V, Function>);
  const current = () => {
    const v = value();
    return v !== undefined ? v : inner();
  };
  const set = (next: V | ((prev: V) => V)) => {
    const resolved = typeof next === "function" ? (next as (prev: V) => V)(untrack(current)) : next;
    if (untrack(value) === undefined) setInner(() => resolved as Exclude<V, Function>);
    onChange?.(resolved);
  };
  return [current, set] as const;
}

/** Keeps a user's column order while columns come and go: newcomers land after their predecessor. */
function reconcileOrder(order: readonly string[] | null, keys: readonly string[]) {
  if (!order) return keys.slice();
  const present = new Set(keys);
  const result = order.filter((k) => present.has(k));
  const placed = new Set(result);
  keys.forEach((key, i) => {
    if (placed.has(key)) return;
    const prev = keys
      .slice(0, i)
      .reverse()
      .find((k) => placed.has(k));
    result.splice(prev ? result.indexOf(prev) + 1 : 0, 0, key);
    placed.add(key);
  });
  return result;
}

/** Deterministic bar width for skeleton cells. */
function skeletonWidth(row: number, col: number) {
  return 38 + ((row * 37 + col * 53) % 47);
}

/* -------------------------------------------------------------------------- */
/*                                   Pieces                                   */
/* -------------------------------------------------------------------------- */

export const tableHeaderLabelClass =
  "group/label flex h-full min-w-0 flex-1 items-center gap-1.5 rounded-lg px-3 text-ui font-medium text-muted-foreground outline-none select-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring data-[reorderable=true]:cursor-grab data-[dragging=true]:cursor-grabbing";

export function TableSortIndicator(props: { direction: SortDirection | null }) {
  return (
    <Show
      when={props.direction}
      fallback={
        <ChevronsUpDownIcon
          aria-hidden="true"
          class="size-3.5 shrink-0 opacity-50 transition-opacity duration-150 group-hover/label:opacity-80 group-focus-visible/label:opacity-80"
        />
      }
    >
      <Show when={props.direction === "desc"} fallback={<ArrowUpIcon aria-hidden="true" class="size-3.5 shrink-0 text-foreground" />}>
        <ArrowDownIcon aria-hidden="true" class="size-3.5 shrink-0 text-foreground" />
      </Show>
    </Show>
  );
}

/** A placeholder row of pulsing bars. */
export function TableSkeletonRow(props: {
  index: number;
  /** Cell widths in px, in display order. */
  cells: readonly number[];
  height: number;
  cellPaddingClass?: string;
  class?: string;
}) {
  return (
    <div
      aria-hidden="true"
      data-slot="table-skeleton-row"
      class={cn("flex items-center border-b border-border last:border-b-0", props.class)}
      style={{ height: px(props.height) }}
    >
      <For each={props.cells}>
        {(width, c) => (
          <div class={cn("shrink-0", props.cellPaddingClass ?? "px-3")} style={{ width: px(width) }}>
            <div
              class="h-2.5 animate-pulse rounded-full bg-muted motion-reduce:animate-none"
              style={{ width: `${skeletonWidth(props.index, c())}%`, "animation-delay": `${(props.index % 6) * 90}ms` }}
            />
          </div>
        )}
      </For>
    </div>
  );
}

/** Default band under the rows while the next page loads. */
export function TableLoadingFooter(props: { label?: JSX.Element }) {
  return (
    <div role="status" class="flex h-full items-center justify-center gap-2.5 text-ui text-muted-foreground">
      <Spinner />
      {props.label ?? TABLE_LABELS.loadingMore}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*                                    Table                                   */
/* -------------------------------------------------------------------------- */

type Entry<T> = { row: T; dataIndex: number; id: string };
type Drag = { key: string; startX: number; dx: number; active: boolean; target: number; origin: number };

export function Table<T>(props: TableProps<T>) {
  const labels = createMemo(() => ({ ...TABLE_LABELS, ...props.labels }));
  const role = () => props.role ?? "table";
  const size = () => props.size ?? "default";
  const height = () => props.height ?? 440;
  const minColumnWidth = () => props.minColumnWidth ?? 72;
  const rowHeight = () => props.rowHeight ?? (size() === "sm" ? 36 : 44);
  const headerHeight = () => props.headerHeight ?? (size() === "sm" ? 34 : 40);
  const cellPaddingClass = () => (size() === "sm" ? "px-2.5" : "px-3");
  const animate = () => (props.animateLayout ?? true) && !reducedMotion();
  const isSurface = () => props.variant !== "plain";

  let scroller: HTMLDivElement | undefined;
  let body: HTMLDivElement | undefined;
  // The default row-grip lane for `rowReorderable`; made on first use (hoisted, so any memo may ask).
  let grip: NonNullable<TableProps<T>["gutter"]> | undefined;
  function gutterDef() {
    return props.gutter ?? (props.rowReorderable ? (grip ??= makeGripGutter()) : undefined);
  }
  let header: HTMLDivElement | undefined;

  /* rows ------------------------------------------------------------------- */
  const rows = createMemo<Entry<T>[]>(() => {
    const getId = props.getRowId;
    return props.data.map((row, dataIndex) => ({ row, dataIndex, id: getId ? getId(row, dataIndex) : String(dataIndex) }));
  });

  /* columns: order + widths ------------------------------------------------ */
  const columnByKey = createMemo(() => new Map(props.columns.map((c) => [c.key, c])));
  const columnKeys = createMemo(() => props.columns.map((c) => c.key), {
    equals: (a: string[], b: string[]) => a.length === b.length && a.every((k, i) => k === b[i]),
  });
  const [orderState, setOrderState] = createControllableState<readonly string[] | null>(
    () => props.columnOrder,
    untrack(() => props.defaultColumnOrder) ?? null,
    (keys) => keys && props.onColumnOrderChange?.(keys.slice()),
  );
  // Pinned columns sit immediately after the leading gutter/checkbox lanes.
  const baseOrder = createMemo(() => {
    const byKey = columnByKey();
    const order = reconcileOrder(orderState(), columnKeys());
    const pin = (k: string) => byKey.get(k)?.pinned;
    return [...order.filter((k) => pin(k) === "start"), ...order.filter((k) => !pin(k)), ...order.filter((k) => pin(k) === "end")];
  });
  const endPinnedCount = createMemo(() => baseOrder().filter((k) => columnByKey().get(k)?.pinned === "end").length);
  /** Index past the last movable column: reordering stays between the pinned groups. */
  const lastMovable = () => baseOrder().length - 1 - endPinnedCount();
  const pinnedCount = createMemo(() => baseOrder().filter((k) => columnByKey().get(k)?.pinned === "start").length);

  const [widthOverrides, setWidthOverrides] = createSignal<Record<string, number>>({});
  const [viewportWidth, setViewportWidth] = createSignal(0);
  /** Thickness of a classic (space-taking) horizontal scrollbar; 0 with overlay scrollbars or no overflow. */
  const [scrollbarX, setScrollbarX] = createSignal(0);
  const [isRtl, setIsRtl] = createSignal(false);

  onSettled(() => {
    const el = scroller;
    if (!el) return;
    const update = () => {
      setViewportWidth(el.clientWidth);
      setScrollbarX(Math.max(0, el.offsetHeight - el.clientHeight));
      setIsRtl(getComputedStyle(el).direction === "rtl");
      const offset = Math.abs(el.scrollLeft);
      const max = Math.max(0, el.scrollWidth - el.clientWidth);
      el.toggleAttribute("data-scrolled-start", offset > 0.5);
      el.toggleAttribute("data-scrolled-end", offset < max - 0.5);
      el.toggleAttribute("data-scrolled-top", el.scrollTop > 0.5);
    };
    update();
    el.addEventListener("scroll", update, { passive: true });
    const observer = new ResizeObserver(update);
    observer.observe(el);
    if (el.firstElementChild) observer.observe(el.firstElementChild);
    return () => {
      el.removeEventListener("scroll", update);
      observer.disconnect();
    };
  });

  const leadWidth = () => (gutterDef()?.width ?? 0) + (props.selectable ? SELECT_WIDTH : 0);
  const widths = createMemo(() => {
    const result: Record<string, number> = {};
    const overrides = widthOverrides();
    let sum = 0;
    const growers: string[] = [];
    for (const key of baseOrder()) {
      const column = columnByKey().get(key);
      if (!column) continue;
      const override = overrides[key];
      const width = override ?? column.width ?? DEFAULT_COLUMN_WIDTH;
      result[key] = width;
      sum += width;
      if (column.grow && override == null) growers.push(key);
    }
    const spare = viewportWidth() - leadWidth() - sum;
    if (spare > 0 && growers.length) {
      const share = spare / growers.length;
      for (const key of growers) result[key] += share;
    }
    return result;
  });
  const widthOf = (key: string) => widths()[key] ?? 0;

  /* drag-to-reorder -------------------------------------------------------- */
  const [drag, setDrag] = createSignal<Drag | null>(null);
  let dragState: Drag | null = null;
  let suppressClick = false;

  const layout = (order: readonly string[]) => {
    const x: Record<string, number> = {};
    let cursor = leadWidth();
    for (const key of order) {
      x[key] = cursor;
      cursor += widthOf(key);
    }
    return { x, end: cursor };
  };
  const baseLayout = createMemo(() => layout(baseOrder()));
  const displayOrder = createMemo(() => {
    const d = drag();
    if (!d?.active) return baseOrder();
    const others = baseOrder().filter((k) => k !== d.key);
    others.splice(d.target, 0, d.key);
    return others;
  });
  const displayLayout = createMemo(() => layout(displayOrder()));
  const contentWidth = () => displayLayout().end;

  const pinnedFloor = createMemo(() => {
    let cursor = leadWidth();
    for (let i = 0; i < pinnedCount(); i++) cursor += widthOf(baseOrder()[i]);
    return cursor;
  });

  const endPinnedWidth = createMemo(() => {
    let sum = 0;
    for (let i = baseOrder().length - endPinnedCount(); i < baseOrder().length; i++) sum += widthOf(baseOrder()[i]);
    return sum;
  });

  const columnX = (key: string) => {
    const d = drag();
    if (d?.active && d.key === key) {
      const w = widthOf(key);
      const ceiling = contentWidth() - w - endPinnedWidth();
      return Math.min(Math.max(d.origin + d.dx, pinnedFloor()), Math.max(pinnedFloor(), ceiling));
    }
    return displayLayout().x[key] ?? 0;
  };
  const translateX = (key: string) => `translateX(${isRtl() ? -columnX(key) : columnX(key)}px)`;

  const commitOrder = (next: string[]) => {
    if (next.join("\u0000") !== baseOrder().join("\u0000")) setOrderState(next);
  };

  const dropTarget = (key: string, left: number) => {
    const center = left + widthOf(key) / 2;
    let cursor = leadWidth();
    let target = 0;
    for (const other of baseOrder()) {
      if (other === key) continue;
      const ow = widthOf(other);
      if (cursor + ow / 2 < center) target++;
      cursor += ow;
    }
    return Math.min(Math.max(pinnedCount(), target), Math.max(pinnedCount(), lastMovable()));
  };

  /* resize ----------------------------------------------------------------- */
  const [resizingKey, setResizingKey] = createSignal<string | null>(null);
  let resizeState: { key: string; startX: number; startWidth: number } | null = null;
  const minFor = (column: TableColumn<T>) => column.minWidth ?? minColumnWidth();
  const setWidth = (key: string, width: number) => setWidthOverrides((prev) => ({ ...prev, [key]: Math.round(width) }));

  /* sort ------------------------------------------------------------------- */
  const [sort, setSort] = createControllableState<SortState>(
    () => props.sort,
    untrack(() => props.defaultSort) ?? null,
    (next) => props.onSortChange?.(next),
  );
  const sortedRows = createMemo(() => {
    const s = sort();
    const list = rows();
    if (!s || props.manualSorting) return list;
    const column = untrack(columnByKey).get(s.key);
    if (!column) return list;
    const read = column.sortValue ?? ((row: T) => readValue(row, column));
    const keyed = list.map((entry) => ({ entry, value: read(entry.row) }));
    const dir = s.direction === "asc" ? 1 : -1;
    keyed.sort((a, b) => {
      // Empty values always sink, whichever way the column sorts.
      if (a.value == null || b.value == null) return compareTableValues(a.value, b.value);
      return compareTableValues(a.value, b.value) * dir || a.entry.dataIndex - b.entry.dataIndex;
    });
    return keyed.map((k) => k.entry);
  });

  const toggleSort = (key: string) =>
    setSort((prev) => {
      if (!prev || prev.key !== key) return { key, direction: "asc" };
      if (prev.direction === "asc") return { key, direction: "desc" };
      return null;
    });

  const [announcement, setAnnouncement] = createSignal("");
  createEffect(
    () => {
      const s = sort();
      return s ? `${s.key}:${s.direction}` : "";
    },
    (key, prev) => {
      if (prev === undefined || key === prev) return;
      const s = untrack(sort);
      if (!s) {
        setAnnouncement(untrack(labels).sortingRemoved);
        return;
      }
      const header = untrack(columnByKey).get(s.key)?.header;
      setAnnouncement(untrack(labels).sortedBy(typeof header === "string" ? header : s.key, s.direction));
    },
  );

  /* selection -------------------------------------------------------------- */
  const [selectedList, setSelectedList] = createControllableState<readonly string[]>(
    () => props.selectedRowIds,
    untrack(() => props.defaultSelectedRowIds) ?? [],
    (ids) => props.onSelectionChange?.(ids.slice()),
  );
  const selected = createMemo(() => new Set(selectedList()));
  const selectionSummary = createMemo(() => {
    const set = selected();
    const list = rows();
    if (!set.size || !list.length) return { all: false, some: false };
    let count = 0;
    for (const r of list) if (set.has(r.id)) count++;
    return { all: count === list.length, some: count > 0 };
  });
  let anchor: number | null = null;
  let shiftHeld = false;

  const toggleRow = (index: number, checked: boolean, shift: boolean) => {
    const order = sortedRows();
    const next = new Set(selected());
    if (shift && anchor != null) {
      const [from, to] = anchor < index ? [anchor, index] : [index, anchor];
      for (let i = from; i <= to; i++) {
        const id = order[i]?.id;
        if (id == null) continue;
        if (checked) next.add(id);
        else next.delete(id);
      }
    } else {
      const id = order[index].id;
      if (checked) next.add(id);
      else next.delete(id);
    }
    anchor = index;
    setSelectedList(Array.from(next));
  };
  const toggleAll = () => setSelectedList(selectionSummary().all ? [] : rows().map((r) => r.id));

  const onSwipeStart = (event: PointerEvent & { currentTarget: HTMLDivElement }) => {
    if (!props.selectable || props.swipeSelect === false || !event.shiftKey || event.button !== 0 || event.pointerType === "touch") return;
    const box = (event.target as Element).closest('[data-slot="checkbox-root"]');
    const startRow = box?.closest<HTMLElement>("div[data-row-id]");
    if (!box || !startRow) return;
    const order = sortedRows();
    const startId = startRow.dataset.rowId ?? "";
    const start = order.findIndex((r) => r.id === startId);
    if (start === -1) return;
    event.preventDefault();

    const value = !selected().has(startId);
    const snapshot = new Set(selected());
    const target = event.currentTarget;
    const container = scroller;
    let current = start;
    let dragged = false;
    let pointer = { x: event.clientX, y: event.clientY };
    let frame = 0;

    const apply = (index: number) => {
      const next = new Set(snapshot);
      const [from, to] = start < index ? [start, index] : [index, start];
      for (let pos = from; pos <= to; pos++) {
        const id = order[pos]?.id;
        if (id == null) continue;
        if (value) next.add(id);
        else next.delete(id);
      }
      anchor = index;
      setSelectedList(Array.from(next));
    };

    const scrollable = () => (container && container.scrollHeight > container.clientHeight + 1 ? container : null);
    const visibleBounds = () => {
      const s = scrollable();
      const bounds = s ? s.getBoundingClientRect() : { top: 0, bottom: window.innerHeight };
      const top = s && header ? Math.max(bounds.top, header.getBoundingClientRect().bottom) : bounds.top;
      return { top, bottom: bounds.bottom };
    };

    const hitTest = () => {
      const { top, bottom } = visibleBounds();
      const rect = target.getBoundingClientRect();
      const y = Math.min(Math.max(pointer.y, top + 6), bottom - 6);
      const x = Math.min(Math.max(pointer.x, rect.left + 1), rect.right - 1);
      const hit = document.elementFromPoint(x, y)?.closest<HTMLElement>("div[data-row-id]");
      let index = hit ? order.findIndex((r) => r.id === (hit.dataset.rowId ?? "")) : -1;
      if (index === -1) {
        if (pointer.y < rect.top) index = 0;
        else if (pointer.y > rect.bottom) index = order.length - 1;
        else index = Math.min(Math.max(Math.floor((y - rect.top) / rowHeight()), 0), order.length - 1);
      }
      if (index === current) return;
      current = index;
      if (index !== start) dragged = true;
      if (dragged) apply(index);
    };

    const autoScroll = () => {
      frame = 0;
      const { top, bottom } = visibleBounds();
      const edge = 40;
      let delta = 0;
      if (pointer.y < top + edge) delta = -Math.ceil((top + edge - pointer.y) / 4);
      else if (pointer.y > bottom - edge) delta = Math.ceil((pointer.y - (bottom - edge)) / 4);
      if (delta === 0) return;
      const s = scrollable();
      if (s) s.scrollTop += delta;
      else window.scrollBy(0, delta);
      hitTest();
      frame = requestAnimationFrame(autoScroll);
    };

    const onMove = (e: PointerEvent) => {
      pointer = { x: e.clientX, y: e.clientY };
      hitTest();
      if (!frame) frame = requestAnimationFrame(autoScroll);
    };
    const stopClick = (e: MouseEvent) => {
      e.preventDefault();
      e.stopPropagation();
    };
    const onUp = () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
      cancelAnimationFrame(frame);
      container?.removeAttribute("data-swipe-selecting");
      if (dragged) {
        window.addEventListener("click", stopClick, { capture: true, once: true });
        setTimeout(() => window.removeEventListener("click", stopClick, { capture: true }), 0);
      }
    };

    container?.setAttribute("data-swipe-selecting", "");
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);
  };

  /* row focus -------------------------------------------------------------- */
  // Row elements are slots reused for whichever rows are in view (see the body), so focus is
  // tracked by row id: the focused row stays rendered while it is scrolled away, and focus moves
  // to whichever slot shows it after a scroll, sort or reorder (ASH-112).
  const [focusedRowId, setFocusedRowId] = createSignal<string | null>(null);
  /** Child-index path from the focused row element to the focused element (empty: the row itself). */
  let focusPath: number[] = [];
  /** The row a Tab into the table lands on, when rows are focusable. */
  const [activeRowId, setActiveRowId] = createSignal<string | null>(null);
  const focusedIndex = () => {
    const id = focusedRowId();
    return id == null ? -1 : sortedRows().findIndex((e) => e.id === id);
  };

  /** The rows in view plus the focused row. Stable, so focusing a row in view doesn't rebuild the range. */
  const rangeExtractor = (range: Parameters<typeof defaultRangeExtractor>[0]) => {
    const indexes = defaultRangeExtractor(range);
    const keep = untrack(focusedIndex);
    if (keep >= 0 && keep < range.count && !indexes.includes(keep)) {
      indexes.push(keep);
      indexes.sort((a, b) => a - b);
    }
    return indexes;
  };

  /** Bumped to rebuild the range when keyboard focus moves to a row that is not rendered. */
  const [rangeVersion, setRangeVersion] = createSignal(0);

  /* virtualizer ------------------------------------------------------------ */
  const virtualizer = createVirtualizer(() => {
    const order = sortedRows();
    const rh = rowHeight();
    rangeVersion();
    return {
      // A new function each version: virtual-core caches the range by the extractor's identity.
      rangeExtractor: (range: Parameters<typeof defaultRangeExtractor>[0]) => rangeExtractor(range),
      count: order.length,
      getScrollElement: () => scroller,
      estimateSize: () => rh,
      getItemKey: (index: number) => order[index]?.id ?? index,
      overscan: props.overscan ?? 8,
      scrollMargin: headerHeight(),
      scrollPaddingStart: headerHeight(),
      initialRect: { width: 0, height: height() },
    };
  });
  const visibleRows = createMemo(() => {
    const order = sortedRows();
    return virtualizer
      .items()
      .map((item) => ({ entry: order[item.index], index: item.index, start: item.start }))
      .filter((v) => v.entry);
  });

  const handle: TableHandle = {
    scrollToIndex: (index, options) => virtualizer.instance.scrollToIndex(index, { align: "auto", ...options }),
    scrollToTop: (behavior = "smooth") => scroller?.scrollTo({ top: 0, behavior }),
    element: () => scroller,
  };
  const ref = untrack(() => props.ref);
  if (typeof ref === "function") ref(handle);

  /* infinite scroll -------------------------------------------------------- */
  let firedForCount = -1;
  createEffect(
    () => {
      const items = virtualizer.items();
      return {
        last: items.length ? items[items.length - 1].index : -1,
        count: sortedRows().length,
        loading: !!props.loading,
        threshold: props.endReachedThreshold ?? 8,
      };
    },
    ({ last, count, loading, threshold }) => {
      // A fresh (shorter) dataset, e.g. after a reload, re-arms the trigger.
      if (count < firedForCount) firedForCount = -1;
      const onEnd = untrack(() => props.onEndReached);
      if (!onEnd || loading || count === 0) return;
      if (last >= count - 1 - threshold && firedForCount !== count) {
        firedForCount = count;
        onEnd();
      }
    },
  );

  /* enter animations for new rows / columns -------------------------------- */
  let prevRowIds: Set<string> | null = null;
  createEffect(
    () => rows().map((r) => r.id),
    (ids) => {
      const prev = prevRowIds;
      prevRowIds = new Set(ids);
      if (!prev || !untrack(animate) || !body) return;
      body.querySelectorAll<HTMLElement>("[data-row-id]").forEach((el) => {
        if (!prev.has(el.dataset.rowId ?? "")) {
          el.animate([{ opacity: 0, translate: "0 -6px" }, { opacity: 1, translate: "0 0" }], { duration: 360, easing: EASE });
        }
      });
    },
  );
  let prevColumnKeys: Set<string> | null = null;
  createEffect(columnKeys, (keys) => {
    const prev = prevColumnKeys;
    prevColumnKeys = new Set(keys);
    if (!prev || !untrack(animate) || !scroller) return;
    scroller.querySelectorAll<HTMLElement>("[data-col-key]").forEach((el) => {
      if (!prev.has(el.dataset.colKey ?? "")) {
        el.animate([{ opacity: 0, scale: "0.96 1" }, { opacity: 1, scale: "1 1" }], { duration: 360, easing: EASE });
      }
    });
  });

  /* render helpers --------------------------------------------------------- */
  const orderedColumns = createMemo(() => displayOrder().map((key) => columnByKey().get(key)).filter(Boolean) as TableColumn<T>[]);
  const isDragging = (key: string) => drag()?.active === true && drag()?.key === key;
  const cellMotion = (key: string) => (!animate() || resizingKey() != null || isDragging(key) ? "" : MOVE);
  const cellRole = () => (role() === "grid" ? "gridcell" : "cell");
  const leadCount = () => (gutterDef() ? 1 : 0) + (props.selectable ? 1 : 0);
  const showSkeleton = () => !!props.loading && rows().length === 0;
  const footer = createMemo(() => props.footer ?? (props.loading && rows().length > 0 ? <TableLoadingFooter label={labels().loadingMore} /> : null));
  const footerHeight = () => (footer() ? rowHeight() : 0);
  const bodyHeight = () =>
    showSkeleton() || rows().length === 0 ? Math.max(height() - headerHeight(), rowHeight()) : virtualizer.totalSize() + footerHeight();
  const skeletonCount = () => props.skeletonRows ?? Math.max(1, Math.ceil((height() - headerHeight()) / rowHeight()));

  const hasPinned = () => pinnedCount() > 0 || endPinnedCount() > 0;
  const firstEndPinnedKey = () => (endPinnedCount() > 0 ? baseOrder()[baseOrder().length - endPinnedCount()] : undefined);
  const lastPinnedKey = () => (pinnedCount() > 0 ? orderedColumns()[pinnedCount() - 1]?.key : undefined);
  const pinOffsets = createMemo(() => {
    const offsets: Record<string, number> = {};
    let cursor = leadWidth();
    for (const col of orderedColumns()) {
      if (col.pinned === "start") {
        offsets[col.key] = cursor;
        cursor += widthOf(col.key);
      }
    }
    // End-pinned columns: distance from the end edge, last column at 0.
    let fromEnd = 0;
    for (const col of [...orderedColumns()].reverse()) {
      if (col.pinned !== "end") continue;
      offsets[col.key] = fromEnd;
      fromEnd += widthOf(col.key);
    }
    return offsets;
  });

  /** Sticky placement for a pinned cell; the first end-pinned one is pushed to the row's end. */
  const pinStyle = (column: TableColumn<T>): JSX.CSSProperties =>
    column.pinned === "end"
      ? {
          "inset-inline-end": px(pinOffsets()[column.key] ?? 0),
          "margin-inline-start": column.key === firstEndPinnedKey() ? "auto" : undefined,
          width: px(widthOf(column.key)),
        }
      : { "inset-inline-start": px(pinOffsets()[column.key] ?? 0), width: px(widthOf(column.key)) };

  const pinnedHeadBg = () => (isSurface() ? "bg-(--table-head-bg)" : "bg-(--table-bg)");
  const pinnedBodyBg =
    "bg-(--table-bg) group-hover/row:bg-(--table-hover) group-data-selected/row:bg-(--table-selected) group-data-selected/row:group-hover/row:bg-(--table-selected-hover)";

  const headerName = (column: TableColumn<T>) => (typeof column.header === "string" ? column.header : column.key);

  const headerContext = (column: TableColumn<T>, colIndex: () => number): TableHeaderContext<T> => {
    const canReorder = () => !!props.reorderable && !column.pinned;
    const labelProps: TableHeaderLabelProps = {
      get "data-dragging"() {
        return isDragging(column.key) ? "true" : "false";
      },
      get "data-reorderable"() {
        return canReorder() ? "true" : "false";
      },
      onPointerDown: (e) => {
        if (!canReorder() || e.button !== 0) return;
        if (e.target.closest("input,textarea,select,[data-no-drag]")) return;
        e.currentTarget.setPointerCapture(e.pointerId);
        dragState = {
          key: column.key,
          startX: e.clientX,
          dx: 0,
          active: false,
          target: baseOrder().indexOf(column.key),
          origin: baseLayout().x[column.key] ?? 0,
        };
      },
      onPointerMove: (e) => {
        const d = dragState;
        if (!d || d.key !== column.key) return;
        const dx = (e.clientX - d.startX) * (isRtl() ? -1 : 1);
        if (!d.active && Math.abs(dx) < DRAG_THRESHOLD) return;
        const next = { ...d, dx, active: true, target: dropTarget(d.key, d.origin + dx) };
        dragState = next;
        setDrag(next);
      },
      onPointerUp: () => {
        const d = dragState;
        dragState = null;
        if (!d?.active) return;
        suppressClick = true;
        const next = baseOrder().filter((k) => k !== d.key);
        next.splice(d.target, 0, d.key);
        setDrag(null);
        commitOrder(next);
      },
      onPointerCancel: () => {
        dragState = null;
        setDrag(null);
      },
      onClick: () => {
        if (suppressClick) {
          suppressClick = false;
          return;
        }
        if (column.sortable) toggleSort(column.key);
      },
      onKeyDown: (e) => {
        if (!canReorder() || !e.altKey || (e.key !== "ArrowLeft" && e.key !== "ArrowRight")) return;
        e.preventDefault();
        const order = baseOrder();
        const from = order.indexOf(column.key);
        const step = (e.key === "ArrowLeft" ? -1 : 1) * (isRtl() ? -1 : 1);
        const to = Math.min(Math.max(from + step, pinnedCount()), lastMovable());
        if (to !== from) commitOrder(moveItem(order, from, to));
      },
    };
    return {
      column,
      get colIndex() {
        return colIndex();
      },
      get sort() {
        const s = sort();
        return s?.key === column.key ? s.direction : null;
      },
      labelProps,
    };
  };

  /* row reordering ------------------------------------------------------- */
  const [rowDrag, setRowDrag] = createSignal<{ id: string; from: number; to: number; dy: number } | null>(null);
  const canReorderRows = () => !!props.rowReorderable && !sort();

  const startRowDrag = (e: PointerEvent, from: number, id: string) => {
    const el = scroller;
    if (!canReorderRows() || e.button !== 0 || !el) return;
    e.preventDefault();
    e.stopPropagation();
    const sy = e.clientY;
    const s0 = el.scrollTop;
    const n = sortedRows().length;
    let y = sy;
    let started = false;
    let frame = 0;
    const update = () => {
      const dy = y - sy + (el.scrollTop - s0);
      setRowDrag({ id, from, to: Math.max(0, Math.min(n - 1, from + Math.round(dy / rowHeight()))), dy });
    };
    // Scroll while the pointer rests near the top or bottom edge.
    const tick = () => {
      const r = el.getBoundingClientRect();
      const top = r.top + headerHeight();
      if (y < top + 32) el.scrollTop -= Math.ceil((top + 32 - y) / 4);
      else if (y > r.bottom - 32) el.scrollTop += Math.ceil((y - (r.bottom - 32)) / 4);
      update();
      frame = requestAnimationFrame(tick);
    };
    const move = (ev: PointerEvent) => {
      y = ev.clientY;
      if (!started) {
        if (Math.abs(y - sy) < DRAG_THRESHOLD) return;
        started = true;
        frame = requestAnimationFrame(tick);
      }
      update();
    };
    const end = (cancel: boolean) => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", onCancel);
      window.removeEventListener("keydown", key, true);
      cancelAnimationFrame(frame);
      const d = rowDrag();
      if (started && !cancel && d && d.to !== d.from) {
        props.onRowReorder?.({ rowId: id, from: d.from, to: d.to });
        setAnnouncement(labels().rowMoved(d.to + 1, n));
      }
      setRowDrag(null);
    };
    const up = () => end(false);
    const onCancel = () => end(true);
    const key = (ev: KeyboardEvent) => {
      if (ev.key !== "Escape" || !started) return;
      ev.preventDefault();
      ev.stopPropagation();
      end(true);
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", onCancel);
    window.addEventListener("keydown", key, true);
  };

  /** How far a row sits from its slot while another row is dragged over it. */
  const rowShift = (index: number, id: string) => {
    const d = rowDrag();
    if (!d) return 0;
    if (id === d.id) return d.dy;
    if (d.from < d.to && index > d.from && index <= d.to) return -rowHeight();
    if (d.to < d.from && index >= d.to && index < d.from) return rowHeight();
    return 0;
  };

  /** Where a row is now; the grip reads it at event time rather than from a stale context. */
  const indexOfRow = (id: string) => sortedRows().findIndex((e) => e.id === id);

  /* row keyboard and focus ------------------------------------------------- */
  const rowsFocusable = () => !!props.onRowClick;
  const hintId = createUniqueId();
  const rowElement = (id: string) => body?.querySelector<HTMLElement>(`[role="row"][data-row-id="${CSS.escape(id)}"]`) ?? null;
  /** The row in the Tab order: the last one focused while it is in view, else the first in view. */
  const tabRowId = createMemo(() => {
    if (!rowsFocusable()) return null;
    const items = visibleRows();
    const active = activeRowId();
    if (active != null && items.some((v) => v.entry.id === active)) return active;
    return items[0]?.entry.id ?? null;
  });

  const pathTo = (root: Element, el: Element) => {
    const path: number[] = [];
    for (let n: Element | null = el; n && n !== root; n = n.parentElement) {
      if (!n.parentElement) return [];
      path.unshift(Array.prototype.indexOf.call(n.parentElement.children, n));
    }
    return path;
  };
  const resolvePath = (root: Element, path: number[]) => {
    let n: Element | undefined = root;
    for (const i of path) n = n?.children[i];
    return n as HTMLElement | undefined;
  };

  const onBodyFocusIn = (e: FocusEvent) => {
    const target = e.target as HTMLElement;
    const row = target.closest<HTMLElement>('[role="row"][data-row-id]');
    if (!row || !body?.contains(row)) return;
    const id = row.dataset.rowId!;
    focusPath = pathTo(row, target);
    setFocusedRowId(id);
    if (rowsFocusable()) setActiveRowId(id);
  };
  const onBodyFocusOut = (e: FocusEvent) => {
    const next = e.relatedTarget as Node | null;
    if (next && body?.contains(next)) return;
    const target = e.target as HTMLElement;
    // A focused element whose slot was removed also blurs; keep following its row then.
    queueMicrotask(() => {
      if (target.isConnected && !body?.contains(document.activeElement)) setFocusedRowId(null);
    });
  };

  // After the slots are reassigned, put focus back on the element that now shows the focused row.
  createEffect(visibleRows, () => {
    const id = untrack(focusedRowId);
    if (id == null || !body) return;
    const active = document.activeElement;
    if (active && active !== document.body && !body.contains(active)) return;
    const row = rowElement(id);
    if (!row || (active && row.contains(active))) return;
    (resolvePath(row, focusPath) ?? row).focus({ preventScroll: true });
  });

  const focusRowAt = (index: number) => {
    const order = sortedRows();
    const entry = order[Math.max(0, Math.min(order.length - 1, index))];
    if (!entry) return;
    focusPath = [];
    setActiveRowId(entry.id);
    setFocusedRowId(entry.id);
    if (!untrack(visibleRows).some((v) => v.entry.id === entry.id)) setRangeVersion((n) => n + 1);
    virtualizer.instance.scrollToIndex(indexOfRow(entry.id), { align: "auto" });
    flush();
    rowElement(entry.id)?.focus({ preventScroll: true });
  };

  const onRowKeyDown = (e: KeyboardEvent, index: number, ctx: () => TableRowContext<T>) => {
    if (!props.onRowClick || e.target !== e.currentTarget || e.altKey || e.ctrlKey || e.metaKey) return;
    const page = Math.max(1, Math.floor((height() - headerHeight()) / rowHeight()) - 1);
    let to: number;
    switch (e.key) {
      case "Enter":
      case " ":
        e.preventDefault();
        if (!e.repeat) props.onRowClick(ctx(), e);
        return;
      case "ArrowDown":
        to = index + 1;
        break;
      case "ArrowUp":
        to = index - 1;
        break;
      case "Home":
        to = 0;
        break;
      case "End":
        to = sortedRows().length - 1;
        break;
      case "PageDown":
        to = index + page;
        break;
      case "PageUp":
        to = index - page;
        break;
      default:
        return;
    }
    e.preventDefault();
    focusRowAt(to);
  };

  const moveRowBy = (e: KeyboardEvent, id: string) => {
    const by = e.key === "ArrowUp" ? -1 : e.key === "ArrowDown" ? 1 : 0;
    if (!by || !canReorderRows()) return;
    e.preventDefault();
    e.stopPropagation();
    const n = sortedRows().length;
    const from = indexOfRow(id);
    const to = from + by;
    if (from < 0 || to < 0 || to >= n) return;
    props.onRowReorder?.({ rowId: id, from, to });
    setAnnouncement(labels().rowMoved(to + 1, n));
    // Bring the row into view and keep focus on its grip, which may be redrawn.
    queueMicrotask(() => {
      virtualizer.instance.scrollToIndex(to, { align: "auto" });
      scroller?.querySelector<HTMLElement>(`[data-row-id="${CSS.escape(id)}"] [data-slot="table-row-grip"]`)?.focus({ preventScroll: true });
    });
  };

  function makeGripGutter(): NonNullable<TableProps<T>["gutter"]> {
    return {
      width: 32,
      cell: (ctx) => (
        <button
          type="button"
          data-slot="table-row-grip"
          aria-label={labels().reorderRow(indexOfRow(ctx.rowId) + 1)}
          disabled={!canReorderRows()}
          class="inline-flex h-7 w-5 cursor-grab touch-none items-center justify-center rounded-md text-muted-foreground outline-none hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring active:cursor-grabbing disabled:cursor-default disabled:opacity-30 disabled:hover:bg-transparent"
          onPointerDown={(e) => startRowDrag(e, indexOfRow(ctx.rowId), ctx.rowId)}
          onClick={(e) => e.stopPropagation()}
          onKeyDown={(e) => moveRowBy(e, ctx.rowId)}
        >
          <GripVerticalIcon class="size-3.5" />
        </button>
      ),
    };
  }

  const rowContext = (entry: Entry<T>, index: number): TableRowContext<T> => ({
    row: entry.row,
    rowId: entry.id,
    rowIndex: index,
    dataIndex: entry.dataIndex,
    get selected() {
      return selected().has(entry.id);
    },
  });

  return (
    <div
      data-slot="table-container"
      data-variant={isSurface() ? "surface" : "plain"}
      data-size={size()}
      class={cn(
        "frame-xl frame-border w-full overflow-hidden bg-card p-px text-ui text-card-foreground shadow-border",
        // Neutral fills only: selection darkens the row with the foreground, never an accent.
        "[--table-bg:var(--card)] [--table-head-bg:color-mix(in_oklab,var(--foreground)_3.5%,var(--table-bg))] [--table-hover:color-mix(in_oklab,var(--foreground)_3%,var(--table-bg))] [--table-selected:color-mix(in_oklab,var(--foreground)_6%,var(--table-bg))] [--table-selected-hover:color-mix(in_oklab,var(--foreground)_9%,var(--table-bg))]",
        props.class,
      )}
      // The scrollbar sits inside the box, so grow by its thickness to keep `height` for header and rows.
      style={{ height: px(height() + scrollbarX()) }}
    >
      <div
        ref={scroller}
        data-slot="table"
        role={role()}
        aria-label={props["aria-label"]}
        aria-rowcount={rows().length + 1}
        aria-colcount={props.columns.length + leadCount()}
        aria-multiselectable={role() === "grid" && props.selectable ? "true" : undefined}
        aria-busy={props.loading ? "true" : undefined}
        tabindex={role() === "table" ? 0 : undefined}
        class="size-full overflow-auto overscroll-contain rounded-inner outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset data-swipe-selecting:cursor-default data-swipe-selecting:select-none"
      >
        <div class="relative min-w-full" style={{ width: px(contentWidth()) }}>
          <span data-slot="table-announcer" role="status" aria-live="polite" aria-atomic="true" class="sr-only">
            {announcement()}
          </span>
          <Show when={rowsFocusable()}>
            <span id={hintId} class="sr-only">
              {labels().openRowHint}
            </span>
          </Show>

          {/* Header ---------------------------------------------------------- */}
          <div
            ref={header}
            role="rowgroup"
            class={cn(
              "sticky top-0 z-20 border-b border-border in-data-scrolled-top:shadow-[0_1px_0_var(--border)]",
              isSurface() ? "bg-(--table-head-bg)" : "bg-(--table-bg)",
            )}
            style={{ height: px(headerHeight()) }}
          >
            <div role="row" aria-rowindex={1} class={cn("relative h-full", hasPinned() && "flex")}>
              <Show when={gutterDef()}>
                {(gutter) => (
                  <div
                    role="columnheader"
                    class={cn(
                      hasPinned()
                        ? cn("sticky start-0 z-30 flex shrink-0 items-center justify-center", pinnedHeadBg())
                        : "absolute inset-y-0 start-0 flex items-center justify-center",
                    )}
                    style={{ width: px(gutter().width) }}
                  >
                    {gutter().header}
                  </div>
                )}
              </Show>
              <Show when={props.selectable}>
                <div
                  role="columnheader"
                  class={cn(
                    hasPinned() ? cn("sticky z-30 flex shrink-0 items-center justify-center", pinnedHeadBg()) : "absolute inset-y-0 flex items-center justify-center",
                  )}
                  style={{ "inset-inline-start": px(gutterDef()?.width ?? 0), width: px(SELECT_WIDTH) }}
                >
                  <Checkbox
                    checked={selectionSummary().all}
                    indeterminate={selectionSummary().some && !selectionSummary().all}
                    onChange={toggleAll}
                    aria-label={selectionSummary().all ? labels().deselectAllRows : labels().selectAllRows}
                    disabled={rows().length === 0}
                  />
                </div>
              </Show>
              <For each={orderedColumns()}>
                {(column, colIndex) => {
                  const ctx = headerContext(column, colIndex);
                  const isPinned = () => !!column.pinned;
                  const isFirstEnd = () => column.key === firstEndPinnedKey();
                  const isLastPinned = () => column.key === lastPinnedKey();
                  const canResize = () => !!props.resizable && column.resizable !== false;
                  const width = () => widthOf(column.key);
                  const alignEnd = column.align === "right";
                  const showButton = () => column.sortable || (!!props.reorderable && !isPinned());
                  return (
                    <div
                      role="columnheader"
                      aria-colindex={leadCount() + colIndex() + 1}
                      aria-sort={column.sortable ? (ctx.sort === "asc" ? "ascending" : ctx.sort === "desc" ? "descending" : "none") : undefined}
                      data-col-key={column.key}
                      data-pinned={column.pinned}
                      data-pinned-edge={isLastPinned() ? "" : undefined}
                      data-dragging={isDragging(column.key) ? "" : undefined}
                      class={cn(
                        "group/header flex items-center focus-within:z-40 hover:z-10",
                        isPinned()
                          ? cn("sticky z-30 shrink-0", pinnedHeadBg(), isLastPinned() && pinnedEdgeClass, isFirstEnd() && pinnedEndEdgeClass)
                          : cn("absolute inset-y-0 start-0", cellMotion(column.key)),
                        isDragging(column.key) && cn("z-40 rounded-xl shadow-raised-hover hover:z-40", pinnedHeadBg()),
                        column.headerClass,
                      )}
                      style={
                        isPinned()
                          ? pinStyle(column)
                          : { width: px(width()), transform: translateX(column.key) }
                      }
                    >
                      <Show
                        when={!props.renderHeader}
                        fallback={props.renderHeader?.(ctx)}
                      >
                        <Show
                          when={showButton()}
                          fallback={
                            <div class={cn(tableHeaderLabelClass, cellPaddingClass(), alignClass(column.align), "hover:text-muted-foreground")}>
                              <span class="truncate">{column.header}</span>
                            </div>
                          }
                        >
                          <button
                            type="button"
                            {...ctx.labelProps}
                            aria-description={props.reorderable && !isPinned() ? labels().reorderHint : undefined}
                            class={cn(
                              tableHeaderLabelClass,
                              cellPaddingClass(),
                              alignClass(column.align),
                              ctx.sort && "text-foreground",
                              !column.sortable && "cursor-default",
                            )}
                          >
                            <Show when={column.sortable && alignEnd}>
                              <TableSortIndicator direction={ctx.sort} />
                            </Show>
                            <span class="truncate">{column.header}</span>
                            <Show when={column.sortable && !alignEnd}>
                              <TableSortIndicator direction={ctx.sort} />
                            </Show>
                          </button>
                        </Show>
                      </Show>
                      {props.headerAccessory?.(ctx)}
                      <Show when={canResize()}>
                        <div
                          role="separator"
                          aria-orientation="vertical"
                          aria-label={labels().resizeColumn(headerName(column))}
                          aria-valuenow={Math.round(width())}
                          aria-valuemin={minFor(column)}
                          tabindex={0}
                          data-resizing={resizingKey() === column.key ? "" : undefined}
                          class="group/resize absolute inset-y-0 -end-1.5 z-10 flex w-3 cursor-col-resize touch-none justify-center outline-none"
                          onPointerDown={(e) => {
                            if (e.button !== 0) return;
                            e.preventDefault();
                            e.stopPropagation();
                            e.currentTarget.setPointerCapture(e.pointerId);
                            resizeState = { key: column.key, startX: e.clientX, startWidth: width() };
                            setResizingKey(column.key);
                          }}
                          onPointerMove={(e) => {
                            const r = resizeState;
                            if (!r) return;
                            const dx = (e.clientX - r.startX) * (isRtl() ? -1 : 1);
                            setWidth(r.key, Math.max(minFor(column), r.startWidth + dx));
                          }}
                          onPointerUp={() => {
                            const r = resizeState;
                            resizeState = null;
                            setResizingKey(null);
                            if (r) props.onColumnResize?.(r.key, Math.round(widths()[r.key] ?? r.startWidth));
                          }}
                          onPointerCancel={() => {
                            resizeState = null;
                            setResizingKey(null);
                          }}
                          onDblClick={() => {
                            setWidthOverrides((prev) => {
                              const next = { ...prev };
                              delete next[column.key];
                              return next;
                            });
                          }}
                          onKeyDown={(e) => {
                            if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
                            e.preventDefault();
                            const dir = (e.key === "ArrowLeft" ? -1 : 1) * (isRtl() ? -1 : 1);
                            const next = Math.max(minFor(column), width() + (e.shiftKey ? 48 : 16) * dir);
                            setWidth(column.key, next);
                            props.onColumnResize?.(column.key, Math.round(next));
                          }}
                        >
                          <span class="h-full w-px bg-transparent transition-[background-color,width] duration-150 group-hover/header:bg-border group-hover/resize:w-0.75 group-hover/resize:rounded-full group-hover/resize:bg-foreground/40 group-focus-visible/resize:w-0.75 group-focus-visible/resize:rounded-full group-focus-visible/resize:bg-foreground/40 group-data-resizing/resize:w-0.75 group-data-resizing/resize:rounded-full group-data-resizing/resize:bg-foreground/40" />
                        </div>
                      </Show>
                    </div>
                  );
                }}
              </For>
            </div>
          </div>

          {/* Body ------------------------------------------------------------ */}
          <div ref={body} data-slot="table-body" role="rowgroup" onPointerDown={onSwipeStart} onFocusIn={onBodyFocusIn} onFocusOut={onBodyFocusOut} class="relative" style={{ height: px(bodyHeight()) }}>
            <Show
              when={!showSkeleton()}
              fallback={
                <div role="row" aria-busy="true" class="absolute inset-x-0 top-0">
                  <span class="sr-only" role="status">
                    {labels().loadingRows}
                  </span>
                  <For each={Array.from({ length: skeletonCount() }, (_, i) => i)}>
                    {(i) => (
                      <TableSkeletonRow
                        index={i}
                        height={rowHeight()}
                        cellPaddingClass={cellPaddingClass()}
                        cells={[
                          ...(gutterDef() ? [gutterDef()!.width] : []),
                          ...(props.selectable ? [SELECT_WIDTH] : []),
                          ...baseOrder().map((k) => widths()[k] ?? DEFAULT_COLUMN_WIDTH),
                        ]}
                      />
                    )}
                  </For>
                </div>
              }
            >
              <Show
                when={rows().length > 0}
                fallback={
                  <div
                    role="row"
                    class="sticky start-0 flex h-full items-center justify-center p-8 text-ui text-muted-foreground"
                    style={{ width: viewportWidth() ? px(viewportWidth()) : "100%" }}
                  >
                    <div role={cellRole()}>{props.emptyState ?? labels().noRows}</div>
                  </div>
                }
              >
                {/* Unkeyed: each element is a slot reused for whichever row scrolls into it, so scrolling
                    updates text instead of building and tearing down rows (and their checkboxes). */}
                <For each={visibleRows()} keyed={false}>
                  {(item) => {
                    const entry = () => item().entry;
                    const ctx = () => rowContext(entry(), item().index);
                    const isSelected = () => selected().has(entry().id);
                    return (
                      <div
                        role="row"
                        aria-rowindex={item().index + 2}
                        aria-selected={role() === "grid" && props.selectable ? (isSelected() ? "true" : "false") : undefined}
                        data-row-id={entry().id}
                        data-selected={isSelected() ? "" : undefined}
                        data-row-dragging={rowDrag()?.id === entry().id ? "" : undefined}
                        tabindex={rowsFocusable() ? (entry().id === tabRowId() ? 0 : -1) : undefined}
                        aria-label={props.rowLabel?.(ctx())}
                        aria-describedby={rowsFocusable() ? hintId : undefined}
                        onClick={(e) => props.onRowClick?.(ctx(), e)}
                        onKeyDown={(e) => onRowKeyDown(e, item().index, ctx)}
                        class={cn(
                          "group/row absolute inset-x-0 top-0 bg-(--table-bg) focus-within:z-10 hover:z-10 hover:bg-(--table-hover)",
                          hasPinned() && "flex",
                          (item().index < rows().length - 1 || footer()) && "border-b border-border",
                          "data-selected:bg-(--table-selected) data-selected:hover:bg-(--table-selected-hover)",
                          // Row elements are reused for whichever rows are in view, so their position only
                          // animates while a row is dragged; otherwise scrolling would slide them around.
                          animate() && (rowDrag() ? "transition-[transform,background-color] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]" : "transition-[background-color] duration-150"),
                          props.onRowClick && "cursor-pointer",
                          // The ring is drawn over the cells, which have their own backgrounds when pinned.
                          "outline-none focus-visible:after:pointer-events-none focus-visible:after:absolute focus-visible:after:inset-0 focus-visible:after:z-30 focus-visible:after:ring-2 focus-visible:after:ring-ring focus-visible:after:ring-inset focus-visible:after:content-['']",
                          "data-row-dragging:z-20 data-row-dragging:shadow-surface data-row-dragging:transition-none",
                          props.rowClass?.(ctx()),
                        )}
                        style={{ height: px(rowHeight()), transform: `translateY(${item().start - headerHeight() + rowShift(item().index, entry().id)}px)` }}
                      >
                        <Show when={gutterDef()}>
                          {(gutter) => (
                            <div
                              role={cellRole()}
                              class={cn(
                                hasPinned()
                                  ? cn("sticky start-0 z-10 flex shrink-0 items-center justify-center", pinnedBodyBg)
                                  : "absolute inset-y-0 start-0 flex items-center justify-center",
                              )}
                              style={{ width: px(gutter().width) }}
                            >
                              {gutter().cell(ctx())}
                            </div>
                          )}
                        </Show>
                        <Show when={props.selectable}>
                          <div
                            role={cellRole()}
                            class={cn(
                              hasPinned()
                                ? cn("sticky z-10 flex shrink-0 items-center justify-center", pinnedBodyBg)
                                : "absolute inset-y-0 flex items-center justify-center",
                            )}
                            style={{ "inset-inline-start": px(gutterDef()?.width ?? 0), width: px(SELECT_WIDTH) }}
                            onClick={(e) => e.stopPropagation()}
                            onPointerDown={(e) => (shiftHeld = e.shiftKey)}
                            onKeyDown={(e) => (shiftHeld = e.shiftKey)}
                          >
                            <Checkbox
                              checked={isSelected()}
                              onChange={(checked) => {
                                toggleRow(item().index, checked, shiftHeld);
                                shiftHeld = false;
                              }}
                              aria-label={labels().selectRow(item().index + 1)}
                            />
                          </div>
                        </Show>
                        <For each={orderedColumns()}>
                          {(column, colIndex) => {
                            const isPinned = () => !!column.pinned;
                            const isFirstEnd = () => column.key === firstEndPinnedKey();
                            const isLastPinned = () => column.key === lastPinnedKey();
                            const value = () => readValue(entry().row, column);
                            const cellCtx = (): TableCellContext<T> => ({ ...ctx(), selected: isSelected(), column, colIndex: colIndex(), value: value() });
                            const content = () => (column.cell ? column.cell(entry().row, cellCtx()) : formatValue(value()));
                            return (
                              <div
                                role={cellRole()}
                                aria-colindex={leadCount() + colIndex() + 1}
                                data-col-key={column.key}
                                data-pinned={column.pinned}
                                data-pinned-edge={isLastPinned() ? "" : undefined}
                                class={cn(
                                  "flex min-w-0 items-center tabular-nums",
                                  cellPaddingClass(),
                                  isPinned()
                                    ? cn("sticky z-10 shrink-0 focus-within:z-20", pinnedBodyBg, isLastPinned() && pinnedEdgeClass, isFirstEnd() && pinnedEndEdgeClass)
                                    : cn("absolute inset-y-0 start-0", cellMotion(column.key)),
                                  alignClass(column.align),
                                  isDragging(column.key) && "z-20 bg-(--table-bg) shadow-raised",
                                  column.class,
                                )}
                                style={
                                  isPinned()
                                    ? pinStyle(column)
                                    : { width: px(widthOf(column.key)), transform: translateX(column.key) }
                                }
                              >
                                {props.renderCell ? (
                                  props.renderCell({ ...cellCtx(), content: content() })
                                ) : (
                                  <div class="min-w-0 truncate">{content()}</div>
                                )}
                              </div>
                            );
                          }}
                        </For>
                      </div>
                    );
                  }}
                </For>
              </Show>
            </Show>

            <Show when={footer() && !showSkeleton() && rows().length > 0}>
              <div class="absolute inset-x-0" style={{ top: px(virtualizer.totalSize()), height: px(footerHeight()) }}>
                <div data-slot="table-footer" class="sticky start-0 h-full" style={{ width: viewportWidth() ? px(viewportWidth()) : "100%" }}>
                  {footer()}
                </div>
              </div>
            </Show>
          </div>
        </div>
      </div>
    </div>
  );
}
