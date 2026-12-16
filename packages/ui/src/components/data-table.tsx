import type { JSX } from "@solidjs/web";
import { DropdownMenu as KMenu } from "@kobalte/core/dropdown-menu";
import {
  columnFilteringFeature,
  createFilteredRowModel,
  createPaginatedRowModel,
  createSortedRowModel,
  rowPaginationFeature,
  rowSortingFeature,
  tableFeatures,
  type ColumnDef,
  type ColumnFiltersState,
} from "@tanstack/table-core";
import { createEffect, createMemo, createSignal, createUniqueId, For, onSettled, Show, untrack } from "solid-js";
import {
  CheckIcon,
  ChevronDownIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  FilterIcon,
  MoreHorizontalIcon,
  SearchIcon,
  SlidersIcon,
  XIcon,
} from "../icons";
import { createSolidTable, storeReactivityBindings } from "../lib/solid-table";
import { cn, composing } from "../lib/utils";
import { Button } from "./button";
import { Input } from "./input";
import { compareTableValues, Table, type SortState, type TableColumn, type TableRowContext, type TableSize, type TableVariant } from "./table";

/*
 * A table with the toolbar and footer most admin pages need, on top of <Table>: search, faceted
 * filters, column visibility, sorting, pinned start columns, row selection with bulk actions,
 * loading skeletons, pagination and empty states. Filtering, sorting and paging run on
 * `@tanstack/table-core`.
 *
 *   <DataTable
 *     data={customers}
 *     columns={columns}
 *     getRowId={(c) => c.id}
 *     filters={[{ key: "status", label: "Status", options: [{ value: "active", label: "Active" }] }]}
 *     selectable
 *     bulkActions={(rows, clear) => <Button size="sm" onClick={clear}>Export {rows.length}</Button>}
 *   />
 *
 * Everything runs client-side on `data` (filter → search → sort → page). For server data, page
 * and filter on the server and render <Table> directly.
 */

export type DataTableColumn<T> = TableColumn<T> & {
  /** Name in the column menu when `header` is not a string. */
  label?: string;
  /** Show in the column visibility menu. Default true for columns with a label or string header. */
  hideable?: boolean;
};

export type DataTableFilterOption = { value: string; label: string; icon?: JSX.Element };

export type DataTableFilter<T> = {
  /** Column key (or any id); the row value is read with `accessor` or `row[key]`. */
  key: string;
  label: string;
  options: readonly DataTableFilterOption[];
  accessor?: (row: T) => string | readonly string[];
};

export type DataTableLabels = {
  search: string;
  clearSearch: string;
  searchResults: (count: number) => string;
  reset: string;
  view: string;
  columns: string;
  filter: string;
  filters: string;
  filterBy: (name: string) => string;
  filterSelection: (name: string, count: number) => string;
  clearFilter: string;
  clearFilters: string;
  selectedCount: (count: number) => string;
  clear: string;
  noItemsYet: (noun: string) => string;
  noMatchingItems: (noun: string) => string;
  tryADifferentSearch: string;
  range: (from: string, to: string, total: string, noun: string) => string;
  rowsPerPage: string;
  pagination: string;
  previousPage: string;
  nextPage: string;
  page: (n: number) => string;
  pageOf: (n: number, count: number) => string;
  rowActions: string;
};

export const DATA_TABLE_LABELS: DataTableLabels = {
  search: "Search…",
  clearSearch: "Clear search",
  searchResults: (n) => (n === 1 ? "1 result" : `${n} results`),
  reset: "Reset",
  view: "View",
  columns: "Columns",
  filter: "Filter",
  filters: "Filters",
  filterBy: (n) => `Filter by ${n}`,
  filterSelection: (n, c) => `${n}: ${c} selected`,
  clearFilter: "Clear filter",
  clearFilters: "Clear filters",
  selectedCount: (n) => `${n} selected`,
  clear: "Clear",
  noItemsYet: (n) => `No ${n} yet`,
  noMatchingItems: (n) => `No matching ${n}`,
  tryADifferentSearch: "Try a different search or remove a filter.",
  range: (from, to, total, noun) => `${from}–${to} of ${total} ${noun}`,
  rowsPerPage: "Rows per page",
  pagination: "Pagination",
  previousPage: "Previous page",
  nextPage: "Next page",
  page: (n) => `Page ${n}`,
  pageOf: (n, count) => `Page ${n} of ${count}`,
  rowActions: "Row actions",
};

export type DataTableProps<T> = {
  data: readonly T[];
  columns: readonly DataTableColumn<T>[];
  getRowId: (row: T, index: number) => string;
  "aria-label"?: string;
  /** Text the search box matches against. Default: every string / number field of the row. `false` hides search. */
  searchText?: ((row: T) => string) | false;
  searchPlaceholder?: string;
  filters?: readonly DataTableFilter<T>[];
  defaultSort?: SortState;
  defaultHiddenColumns?: readonly string[];
  defaultPageSize?: number;
  pageSizeOptions?: readonly number[];
  selectable?: boolean;
  selectedRowIds?: readonly string[];
  onSelectionChange?: (ids: string[]) => void;
  /** Drag across row checkboxes with Shift held to toggle a range (default true). */
  swipeSelect?: boolean;
  /** Pin the first data column (`true`) or specific column keys to the start edge when scrolling sideways. */
  pinStart?: boolean | readonly string[];
  /** Show skeleton rows instead of data rows while fetching. */
  loading?: boolean;
  /** Number of skeleton rows while `loading` with no data (default 5). */
  loadingRows?: number;
  /** Cell density: `default` or compact `sm`. */
  size?: TableSize;
  /** Shown in a bar above the table while rows are selected. */
  bulkActions?: (rows: T[], clear: () => void) => JSX.Element;
  /** Extra controls at the end of the toolbar (export, add). */
  toolbar?: JSX.Element;
  /** Shown when `data` itself is empty. Filtered-to-nothing gets a built-in "No matching …". */
  emptyState?: JSX.Element;
  /** Noun for the footer and empty states ("customers"). Default "rows". */
  noun?: string;
  rowHeight?: number;
  /** A row was clicked, or activated with Enter or Space. Setting it makes rows focusable (see Table). */
  onRowClick?(ctx: TableRowContext<T>, event: MouseEvent | KeyboardEvent): void;
  /** Accessible name of a row, e.g. the record's title. Without it a row is named by its cells. */
  rowLabel?: (ctx: TableRowContext<T>) => string;
  rowClass?: (ctx: TableRowContext<T>) => string | undefined;
  /** `plain` (default): header on the card surface. `surface`: tinted header band. */
  variant?: TableVariant;
  /** Words for the toolbar, empty states and pagination; English by default. */
  labels?: Partial<DataTableLabels>;
  class?: string;
};

const HEADER = 40;
const HEADER_SM = 34;
const EMPTY_HEIGHT = 280;
const SEARCH_ID = "__search";
const filterId = (key: string) => `__filter:${key}`;

function defaultSearchText(row: unknown) {
  if (!row || typeof row !== "object") return String(row ?? "");
  return Object.values(row as Record<string, unknown>)
    .filter((v) => typeof v === "string" || typeof v === "number")
    .join(" ");
}

function readFilterValue<T>(row: T, filter: DataTableFilter<T>): readonly string[] {
  const v = filter.accessor ? filter.accessor(row) : (row as Record<string, unknown>)[filter.key];
  if (Array.isArray(v)) return v.map(String);
  return v == null ? [] : [String(v)];
}

function readColumnValue<T>(row: T, column: DataTableColumn<T>): unknown {
  if (column.sortValue) return column.sortValue(row);
  if (column.accessor) return column.accessor(row);
  return (row as Record<string, unknown>)[column.key];
}

/** Page numbers to show: first, last, one either side of the current page, "…" for gaps. */
function pageRange(page: number, count: number): (number | "gap")[] {
  if (count <= 7) return Array.from({ length: count }, (_, i) => i + 1);
  const left = Math.max(page - 1, 2);
  const right = Math.min(page + 1, count - 1);
  if (left <= 3) return [1, 2, 3, 4, 5, "gap", count];
  if (right >= count - 2) return [1, "gap", count - 4, count - 3, count - 2, count - 1, count];
  return [1, "gap", left, page, right, "gap", count];
}

/* Kobalte menu surfaces, shared by the toolbar menus and row actions. */
const menuContent =
  "z-50 max-h-(--kb-popper-content-available-height) min-w-44 origin-(--kb-menu-content-transform-origin) overflow-y-auto rounded-xl border border-border bg-popover text-popover-foreground shadow-surface p-1 text-popover-foreground outline-none data-expanded:animate-in data-expanded:fade-in-0 data-expanded:zoom-in-95 data-closed:animate-out data-closed:fade-out-0 data-closed:zoom-out-95 motion-reduce:animate-none";
const menuItem =
  "relative flex h-8 cursor-default items-center gap-2 rounded-lg px-2 text-ui outline-none select-none data-disabled:pointer-events-none data-disabled:opacity-50 data-highlighted:bg-fill-hover [&_svg]:size-4 [&_svg]:shrink-0";
const menuCheckItem = cn(menuItem, "ps-8");
const menuLabel = "px-2 pt-1.5 pb-1 text-ui-xs font-medium text-muted-foreground";
const menuSeparator = "-mx-1 my-1 h-px border-0 bg-border";

function MenuCheck() {
  return (
    <KMenu.ItemIndicator class="absolute start-2 inline-flex">
      <CheckIcon class="size-4" />
    </KMenu.ItemIndicator>
  );
}

function FacetCount(props: { children: JSX.Element }) {
  return <span class="-me-0.5 rounded-full bg-fill-active px-1.5 text-ui-xs leading-4.5 font-medium text-foreground tabular-nums">{props.children}</span>;
}

type FacetProps<T> = {
  filter: DataTableFilter<T>;
  counts: Map<string, number>;
  value: readonly string[];
  onValueChange: (value: string[]) => void;
};

/** One filter's options as checkbox rows, each with its row count. */
function FacetOptions<T>(props: FacetProps<T>) {
  return (
    <KMenu.Group>
      <KMenu.GroupLabel class={menuLabel}>{props.filter.label}</KMenu.GroupLabel>
      <For each={props.filter.options}>
        {(o) => (
          <KMenu.CheckboxItem
            class={menuCheckItem}
            closeOnSelect={false}
            checked={props.value.includes(o.value)}
            onChange={(on) => props.onValueChange(on ? [...props.value, o.value] : props.value.filter((v) => v !== o.value))}
          >
            <MenuCheck />
            {o.icon}
            <span class="flex-1 truncate">{o.label}</span>
            <span class="text-ui-xs text-muted-foreground tabular-nums">{props.counts.get(o.value) ?? 0}</span>
          </KMenu.CheckboxItem>
        )}
      </For>
    </KMenu.Group>
  );
}

export function DataTable<T extends object>(props: DataTableProps<T>) {
  const labels = createMemo(() => ({ ...DATA_TABLE_LABELS, ...props.labels }));
  const size = () => props.size ?? "default";
  const noun = () => props.noun ?? "rows";
  const filters = () => props.filters ?? [];
  const searchPlaceholder = () => props.searchPlaceholder ?? labels().search;
  const rowHeight = () => props.rowHeight ?? (size() === "sm" ? 36 : 48);
  const headerHeight = () => (size() === "sm" ? HEADER_SM : HEADER);
  const loadingRows = () => props.loadingRows ?? 5;

  /* table-core: filter → search → sort → page ----------------------------- */
  const features = tableFeatures({
    coreReactivityFeature: storeReactivityBindings(),
    columnFilteringFeature,
    rowSortingFeature,
    rowPaginationFeature,
    filteredRowModel: createFilteredRowModel(),
    sortedRowModel: createSortedRowModel(),
    paginatedRowModel: createPaginatedRowModel(),
  });
  type Features = typeof features;

  const coreColumns = createMemo<ColumnDef<Features, T>[]>(() => {
    const search = props.searchText === false ? null : (props.searchText ?? defaultSearchText);
    return [
      ...props.columns.map(
        (c): ColumnDef<Features, T> => ({
          id: c.key,
          accessorFn: (row: T) => readColumnValue(row, c) ?? undefined,
          sortUndefined: "last",
          sortFn: (a, b, id) => compareTableValues(a.getValue(id), b.getValue(id)),
        }),
      ),
      ...filters().map(
        (f): ColumnDef<Features, T> => ({
          id: filterId(f.key),
          accessorFn: (row: T) => readFilterValue(row, f),
          filterFn: (row, id, want: readonly string[]) => row.getValue<readonly string[]>(id).some((v) => want.includes(v)),
        }),
      ),
      ...(search
        ? [
            {
              id: SEARCH_ID,
              accessorFn: (row: T) => search(row).toLowerCase(),
              filterFn: (row, id, query: string) => row.getValue<string>(id).includes(query),
            } satisfies ColumnDef<Features, T>,
          ]
        : []),
    ];
  });

  const initialSort = untrack(() => props.defaultSort);
  const solid = createSolidTable<Features, T>(
    () => ({
      features,
      columns: coreColumns(),
      getRowId: (row: T, index: number) => props.getRowId(row, index),
      initialState: {
        sorting: initialSort ? [{ id: initialSort.key, desc: initialSort.direction === "desc" }] : [],
        pagination: { pageIndex: 0, pageSize: untrack(() => props.defaultPageSize) ?? 10 },
      },
    }),
    () => props.data,
  );
  const table = solid.table;

  const sort = createMemo<SortState>(() => {
    const s = solid.state().sorting[0];
    return s ? { key: s.id, direction: s.desc ? "desc" : "asc" } : null;
  });
  const setSort = (next: SortState) => {
    table.setSorting(next ? [{ id: next.key, desc: next.direction === "desc" }] : []);
    table.setPageIndex(0);
  };

  const columnFilters = createMemo<ColumnFiltersState>(() => solid.state().columnFilters);
  const setFilter = (id: string, value: unknown) => {
    table.setColumnFilters((prev) => {
      const rest = prev.filter((f) => f.id !== id);
      return value === undefined ? rest : [...rest, { id, value }];
    });
    table.setPageIndex(0);
  };
  const facetValue = (key: string) => (columnFilters().find((f) => f.id === filterId(key))?.value as string[] | undefined) ?? [];
  const setFacet = (key: string, value: string[]) => setFilter(filterId(key), value.length ? value : undefined);

  const [query, setQueryText] = createSignal("");
  const setQuery = (text: string) => {
    setQueryText(text);
    const q = text.trim().toLowerCase();
    setFilter(SEARCH_ID, q ? q : undefined);
  };

  const pagination = () => solid.state().pagination;
  const page = () => pagination().pageIndex + 1;
  const pageSize = () => pagination().pageSize;
  const pageCount = createMemo(() => {
    solid.track();
    return Math.max(1, table.getPageCount());
  });
  const total = createMemo(() => {
    solid.track();
    return table.getPrePaginatedRowModel().rows.length;
  });
  const pageRows = createMemo(() => {
    solid.track();
    return table.getRowModel().rows.map((r) => r.original);
  });
  const goToPage = (p: number) => table.setPageIndex(Math.min(Math.max(1, p), pageCount()) - 1);

  /* columns: visibility and pinning --------------------------------------- */
  const [hidden, setHidden] = createSignal<string[]>([...(untrack(() => props.defaultHiddenColumns) ?? [])]);
  const visibleColumns = createMemo(() => props.columns.filter((c) => !hidden().includes(c.key)));
  const pinnedKeys = createMemo(() => {
    const pin = props.pinStart;
    if (!pin) return new Set<string>();
    if (Array.isArray(pin)) return new Set<string>(pin);
    const first = visibleColumns().find((c) => c.key !== "actions");
    return first ? new Set([first.key]) : new Set<string>();
  });
  const tableColumns = createMemo(() =>
    visibleColumns().map((c) => (pinnedKeys().has(c.key) || c.pinned ? { ...c, pinned: c.pinned ?? ("start" as const) } : c)),
  );
  const hideableColumns = createMemo(() => props.columns.filter((c) => c.hideable ?? (!!c.label || typeof c.header === "string")));
  const columnName = (c: DataTableColumn<T>) => c.label ?? (typeof c.header === "string" ? c.header : c.key);

  const filtering = () => query().trim() !== "" || columnFilters().some((f) => f.id !== SEARCH_ID);
  const activeFilterCount = () => filters().reduce((n, f) => n + facetValue(f.key).length, 0);
  const resetFilters = () => {
    setQueryText("");
    table.setColumnFilters([]);
    table.setPageIndex(0);
  };

  /* facet counts over all data -------------------------------------------- */
  const facetCounts = createMemo(() => {
    const result = new Map<string, Map<string, number>>();
    for (const f of filters()) {
      const m = new Map<string, number>();
      for (const row of props.data) for (const v of readFilterValue(row, f)) m.set(v, (m.get(v) ?? 0) + 1);
      result.set(f.key, m);
    }
    return result;
  });
  const facetProps = (f: DataTableFilter<T>): FacetProps<T> => ({
    filter: f,
    get counts() {
      return facetCounts().get(f.key) ?? new Map();
    },
    get value() {
      return facetValue(f.key);
    },
    onValueChange: (v) => setFacet(f.key, v),
  });

  /* live-region search announcement --------------------------------------- */
  const [announcement, setAnnouncement] = createSignal("");
  createEffect(
    () => [query().trim(), total()] as const,
    ([q, count]) => {
      if (!q) {
        setAnnouncement("");
        return;
      }
      const timer = setTimeout(() => setAnnouncement(untrack(labels).searchResults(count)), 500);
      return () => clearTimeout(timer);
    },
  );

  /* selection keeps rows on other pages ------------------------------------ */
  const [innerSelected, setInnerSelected] = createSignal<string[]>([]);
  const selected = () => (props.selectedRowIds ? [...props.selectedRowIds] : innerSelected());
  const setSelected = (ids: string[]) => {
    if (!props.selectedRowIds) setInnerSelected(ids);
    props.onSelectionChange?.(ids);
  };
  const idOf = createMemo(() => {
    const m = new Map<T, string>();
    props.data.forEach((r, i) => m.set(r, props.getRowId(r, i)));
    return (r: T) => m.get(r) ?? "";
  });
  const pageIds = createMemo(() => new Set(pageRows().map(idOf())));
  const onTableSelection = (next: string[]) => setSelected([...selected().filter((id) => !pageIds().has(id)), ...next]);
  const selectedRows = createMemo(() => {
    const set = new Set(selected());
    return props.data.filter((r) => set.has(idOf()(r)));
  });

  /* toolbar: facets fold into one menu when they can't share a row -------- */
  let toolbar: HTMLDivElement | undefined;
  let searchBox: HTMLDivElement | undefined;
  let facetsBox: HTMLDivElement | undefined;
  let endBox: HTMLDivElement | undefined;
  let searchInput: HTMLInputElement | undefined;
  let facetsWidth = 0;
  const [collapsed, setCollapsed] = createSignal(false);
  const measure = () => {
    const bar = toolbar;
    if (!bar) return;
    if (facetsBox) facetsWidth = facetsBox.scrollWidth;
    const gap = parseFloat(getComputedStyle(bar).columnGap) || 0;
    // Search shares the row from the container breakpoint on; below it, it takes a row of its own.
    const sharesRow = !!searchBox && searchBox.offsetWidth < bar.clientWidth - 1;
    const room = bar.clientWidth - (sharesRow && searchBox ? parseFloat(getComputedStyle(searchBox).minWidth) + gap : 0);
    const end = endBox?.scrollWidth ?? 0;
    setCollapsed(facetsWidth + (end ? gap + end : 0) > room + 0.5);
  };
  onSettled(() => {
    if (!toolbar) return;
    measure();
    const observer = new ResizeObserver(() => measure());
    observer.observe(toolbar);
    return () => observer.disconnect();
  });
  // Facet labels change width with their counts and the Reset button.
  createEffect(
    () => [collapsed(), activeFilterCount(), filtering(), hidden().length] as const,
    ([isCollapsed]) => {
      if (!isCollapsed) requestAnimationFrame(measure);
    },
  );

  /* layout ----------------------------------------------------------------- */
  const isEmpty = () => props.data.length === 0 && !props.loading;
  const showSkeleton = () => !!props.loading && props.data.length === 0;
  const height = () =>
    headerHeight() + (showSkeleton() ? loadingRows() * rowHeight() : pageRows().length ? pageRows().length * rowHeight() : EMPTY_HEIGHT);
  const nf = new Intl.NumberFormat("en-US");
  const rangeText = () => {
    const from = total() === 0 ? 0 : (page() - 1) * pageSize() + 1;
    const to = Math.min(total(), page() * pageSize());
    return labels().range(nf.format(from), nf.format(to), nf.format(total()), noun());
  };
  const pageSizeLabelId = createUniqueId();
  const pageSizeValueId = createUniqueId();

  const empty = () =>
    isEmpty() ? (
      (props.emptyState ?? <p class="text-ui font-medium text-foreground">{labels().noItemsYet(noun())}</p>)
    ) : (
      <div class="flex flex-col items-center gap-1 text-center">
        <span class="mb-2 inline-flex size-9 items-center justify-center rounded-full bg-fill-hover text-muted-foreground">
          <SearchIcon class="size-4" />
        </span>
        <p class="text-ui font-medium text-foreground">{labels().noMatchingItems(noun())}</p>
        <p class="text-ui-sm text-muted-foreground">{labels().tryADifferentSearch}</p>
        <Button class="mt-3" variant="secondary" size="sm" onClick={resetFilters}>
          {labels().clearFilters}
        </Button>
      </div>
    );

  return (
    <div data-slot="data-table" class={cn("@container/data-table flex min-w-0 flex-col gap-3", props.class)}>
      <span data-slot="data-table-announcer" role="status" aria-live="polite" aria-atomic="true" class="sr-only">
        {announcement()}
      </span>

      {/* Toolbar ------------------------------------------------------------ */}
      <div ref={toolbar} data-slot="data-table-toolbar" data-filters={collapsed() ? "menu" : "inline"} class="flex flex-wrap items-center gap-2">
        <Show when={props.searchText !== false}>
          <div
            ref={searchBox}
            data-slot="data-table-search"
            class="relative basis-full @[40rem]/data-table:max-w-64 @[40rem]/data-table:min-w-40 @[40rem]/data-table:flex-1 @[40rem]/data-table:basis-0"
          >
            <SearchIcon aria-hidden="true" class="pointer-events-none absolute start-2.5 top-1/2 z-10 size-3.5 -translate-y-1/2 text-muted-foreground" />
            <Input
              ref={searchInput}
              type="search"
              size="sm"
              value={query()}
              onInput={(e) => !composing(e) && setQuery(e.currentTarget.value)}
              onCompositionEnd={(e) => setQuery(e.currentTarget.value)}
              onKeyDown={(e) => {
                if (composing(e)) return;
                if (e.key === "Escape" && query() !== "") {
                  e.preventDefault();
                  setQuery("");
                }
              }}
              placeholder={searchPlaceholder()}
              aria-label={searchPlaceholder().replace(/…$/, "")}
              class="ps-7.5 pe-7.5 [&::-webkit-search-cancel-button]:hidden"
            />
            <Button
              type="button"
              variant="ghost"
              size="icon-xs"
              tabindex={query() === "" ? -1 : undefined}
              aria-label={labels().clearSearch}
              aria-hidden={query() === "" ? "true" : undefined}
              onClick={() => {
                setQuery("");
                searchInput?.focus();
              }}
              class={cn(
                "absolute end-0.5 top-1/2 -translate-y-1/2 rounded-full text-muted-foreground transition-[opacity,scale,color,background-color] duration-150 hover:text-foreground",
                query() === "" ? "pointer-events-none opacity-0 motion-safe:scale-75" : "opacity-100",
              )}
            >
              <XIcon />
            </Button>
          </div>
        </Show>

        <Show when={filters().length > 0 && collapsed()}>
          <KMenu placement="bottom-start" gutter={4}>
            <KMenu.Trigger
              as={Button}
              variant="secondary"
              size="sm"
              // Named by its visible "Filter", with the count when there is one (WCAG 2.5.3).
              aria-label={activeFilterCount() ? labels().filterSelection(labels().filter, activeFilterCount()) : undefined}
            >
              <FilterIcon data-icon="inline-start" />
              {labels().filter}
              <Show when={activeFilterCount() > 0}>
                <FacetCount>{activeFilterCount()}</FacetCount>
              </Show>
            </KMenu.Trigger>
            <KMenu.Portal>
              <KMenu.Content class={cn(menuContent, "w-56")}>
                <For each={filters()}>
                  {(f, i) => (
                    <>
                      <Show when={i() > 0}>
                        <KMenu.Separator class={menuSeparator} />
                      </Show>
                      <FacetOptions {...facetProps(f)} />
                    </>
                  )}
                </For>
                <Show when={activeFilterCount() > 0}>
                  <KMenu.Separator class={menuSeparator} />
                  <KMenu.Item class={menuItem} onSelect={resetFilters}>
                    {labels().clearFilters}
                  </KMenu.Item>
                </Show>
              </KMenu.Content>
            </KMenu.Portal>
          </KMenu>
        </Show>

        <Show when={(filters().length > 0 || filtering()) && !collapsed()}>
          <div ref={facetsBox} data-slot="data-table-filters" class="flex shrink-0 items-center gap-2">
            <For each={filters()}>
              {(f) => {
                const value = () => facetValue(f.key);
                return (
                  <KMenu placement="bottom-start" gutter={4}>
                    <KMenu.Trigger
                      as={Button}
                      variant="secondary"
                      size="sm"
                      aria-label={value().length ? labels().filterSelection(f.label, value().length) : labels().filterBy(f.label)}
                    >
                      <FilterIcon data-icon="inline-start" />
                      {f.label}
                      <Show when={value().length > 0}>
                        <FacetCount>{value().length}</FacetCount>
                      </Show>
                    </KMenu.Trigger>
                    <KMenu.Portal>
                      <KMenu.Content class={cn(menuContent, "w-52")}>
                        <FacetOptions {...facetProps(f)} />
                        <Show when={value().length > 0}>
                          <KMenu.Separator class={menuSeparator} />
                          <KMenu.Item class={menuItem} onSelect={() => setFacet(f.key, [])}>
                            {labels().clearFilter}
                          </KMenu.Item>
                        </Show>
                      </KMenu.Content>
                    </KMenu.Portal>
                  </KMenu>
                );
              }}
            </For>
            <Show when={filtering()}>
              <Button variant="ghost" size="sm" onClick={resetFilters}>
                {labels().reset}
                <XIcon data-icon="inline-end" />
              </Button>
            </Show>
          </div>
        </Show>

        <div ref={endBox} class="ms-auto flex shrink-0 items-center gap-2">
          {props.toolbar}
          <Show when={hideableColumns().length > 0}>
            <KMenu placement="bottom-end" gutter={4}>
              <KMenu.Trigger as={Button} variant="secondary" size="sm">
                <SlidersIcon data-icon="inline-start" />
                {labels().view}
                <ChevronDownIcon data-icon="inline-end" class="text-muted-foreground" />
              </KMenu.Trigger>
              <KMenu.Portal>
                <KMenu.Content class={cn(menuContent, "w-48")}>
                  <KMenu.Group>
                    <KMenu.GroupLabel class={menuLabel}>{labels().columns}</KMenu.GroupLabel>
                    <For each={hideableColumns()}>
                      {(c) => (
                        <KMenu.CheckboxItem
                          class={menuCheckItem}
                          closeOnSelect={false}
                          checked={!hidden().includes(c.key)}
                          onChange={(on) => setHidden((h) => (on ? h.filter((k) => k !== c.key) : [...h, c.key]))}
                        >
                          <MenuCheck />
                          {columnName(c)}
                        </KMenu.CheckboxItem>
                      )}
                    </For>
                  </KMenu.Group>
                </KMenu.Content>
              </KMenu.Portal>
            </KMenu>
          </Show>
        </div>
      </div>

      {/* Selection bar ------------------------------------------------------ */}
      <Show when={props.selectable && selected().length > 0}>
        <div
          data-slot="data-table-selection"
          class="flex min-h-10 flex-wrap items-center gap-2 rounded-xl bg-fill-hover px-3 py-1.5 text-ui animate-in fade-in-0 slide-in-from-top-1 duration-200 motion-reduce:animate-none"
        >
          <span class="font-medium tabular-nums">{labels().selectedCount(selected().length)}</span>
          <Button variant="ghost" size="xs" onClick={() => setSelected([])}>
            {labels().clear}
          </Button>
          <div class="ms-auto flex flex-wrap items-center gap-2">{props.bulkActions?.(selectedRows(), () => setSelected([]))}</div>
        </div>
      </Show>

      {/* Table -------------------------------------------------------------- */}
      <Table<T>
        aria-label={props["aria-label"]}
        data={pageRows()}
        columns={tableColumns()}
        getRowId={(r) => idOf()(r)}
        sort={sort()}
        onSortChange={setSort}
        selectable={props.selectable}
        selectedRowIds={props.selectable ? selected().filter((id) => pageIds().has(id)) : undefined}
        onSelectionChange={props.selectable ? onTableSelection : undefined}
        swipeSelect={props.swipeSelect}
        loading={showSkeleton()}
        skeletonRows={loadingRows()}
        size={size()}
        rowHeight={rowHeight()}
        headerHeight={headerHeight()}
        height={height()}
        emptyState={empty()}
        onRowClick={props.onRowClick ? (ctx, e) => props.onRowClick?.(ctx, e) : undefined}
        rowLabel={props.rowLabel}
        rowClass={props.rowClass}
        variant={props.variant ?? "plain"}
      />

      {/* Footer ------------------------------------------------------------- */}
      <Show when={props.data.length > 0}>
        <div data-slot="data-table-footer" class="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 px-1">
          <p data-slot="data-table-summary" class="text-ui text-muted-foreground tabular-nums">
            {rangeText()}
          </p>
          <div class="flex items-center gap-4">
            <div data-slot="data-table-page-size" class="hidden items-center gap-2 text-ui text-muted-foreground @[36rem]/data-table:flex">
              <span id={pageSizeLabelId} class="whitespace-nowrap">
                {labels().rowsPerPage}
              </span>
              <KMenu placement="top-end" gutter={4}>
                {/* "Rows per page 50": the label, then the visible value. */}
                <KMenu.Trigger as={Button} variant="secondary" size="sm" aria-labelledby={`${pageSizeLabelId} ${pageSizeValueId}`} class="min-w-16 justify-between tabular-nums">
                  <span id={pageSizeValueId}>{pageSize()}</span>
                  <ChevronDownIcon data-icon="inline-end" class="text-muted-foreground" />
                </KMenu.Trigger>
                <KMenu.Portal>
                  <KMenu.Content class={cn(menuContent, "min-w-24")}>
                    <KMenu.RadioGroup value={String(pageSize())} onChange={(v) => table.setPageSize(Number(v))}>
                      <For each={props.pageSizeOptions ?? [10, 20, 50]}>
                        {(o) => (
                          <KMenu.RadioItem value={String(o)} class={cn(menuCheckItem, "tabular-nums")}>
                            <MenuCheck />
                            {o}
                          </KMenu.RadioItem>
                        )}
                      </For>
                    </KMenu.RadioGroup>
                  </KMenu.Content>
                </KMenu.Portal>
              </KMenu>
            </div>
            <nav data-slot="data-table-pagination" aria-label={labels().pagination} class="flex min-w-0 items-center gap-1">
              <Button variant="ghost" size="icon-sm" aria-label={labels().previousPage} disabled={page() <= 1} onClick={() => goToPage(page() - 1)}>
                <ChevronLeftIcon class="rtl:rotate-180" />
              </Button>
              <ul class="hidden min-w-0 items-center gap-0.5 @[28rem]/data-table:flex">
                <For each={pageRange(page(), pageCount())}>
                  {(p) => (
                    <li>
                      <Show
                        when={p !== "gap" ? p : false}
                        fallback={
                          <span aria-hidden="true" class="grid size-7 place-items-center text-muted-foreground [&_svg]:size-3.5">
                            <MoreHorizontalIcon />
                          </span>
                        }
                      >
                        {(n) => (
                          <Button
                            variant="ghost"
                            size="icon-sm"
                            aria-label={labels().page(n())}
                            aria-current={n() === page() ? "page" : undefined}
                            onClick={() => goToPage(n())}
                            class="w-auto min-w-7 px-1.5 text-ui tabular-nums aria-[current=page]:bg-fill-active"
                          >
                            {n()}
                          </Button>
                        )}
                      </Show>
                    </li>
                  )}
                </For>
              </ul>
              <span class="px-2 text-ui text-muted-foreground tabular-nums @[28rem]/data-table:hidden" aria-live="polite">
                {labels().pageOf(page(), pageCount())}
              </span>
              <Button variant="ghost" size="icon-sm" aria-label={labels().nextPage} disabled={page() >= pageCount()} onClick={() => goToPage(page() + 1)}>
                <ChevronRightIcon class="rtl:rotate-180" />
              </Button>
            </nav>
          </div>
        </div>
      </Show>
    </div>
  );
}

export type DataTableRowAction = {
  label: string;
  icon?: JSX.Element;
  onSelect: () => void;
  destructive?: boolean;
  disabled?: boolean;
  /** Draw a separator above this action. */
  separatorBefore?: boolean;
};

/** "⋯" menu for a row's actions. Clicks don't reach `onRowClick`. */
export function DataTableRowActions(props: { actions: readonly DataTableRowAction[]; label?: string }) {
  return (
    // Only stops the row's click handler; the button inside is the control.
    <div class="flex justify-end" onClick={(e) => e.stopPropagation()}>
      <KMenu placement="bottom-end" gutter={4}>
        <KMenu.Trigger as={Button} variant="ghost" size="icon-xs" aria-label={props.label ?? DATA_TABLE_LABELS.rowActions}>
          <MoreHorizontalIcon />
        </KMenu.Trigger>
        <KMenu.Portal>
          <KMenu.Content class={menuContent}>
            <For each={props.actions}>
              {(action) => (
                <>
                  <Show when={action.separatorBefore}>
                    <KMenu.Separator class={menuSeparator} />
                  </Show>
                  <KMenu.Item
                    class={cn(menuItem, "[&_svg]:text-muted-foreground", action.destructive && "text-destructive-text [&_svg]:text-destructive-text")}
                    disabled={action.disabled}
                    onSelect={action.onSelect}
                  >
                    {action.icon}
                    {action.label}
                  </KMenu.Item>
                </>
              )}
            </For>
          </KMenu.Content>
        </KMenu.Portal>
      </KMenu>
    </div>
  );
}
