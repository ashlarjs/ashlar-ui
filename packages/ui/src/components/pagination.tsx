import type { JSX } from "@solidjs/web";
import { createMemo, createSignal, createUniqueId, For, Show, omit, onSettled } from "solid-js";
import { ChevronDownIcon, ChevronLeftIcon, ChevronRightIcon, MoreHorizontalIcon } from "../icons";
import { trackSelected } from "../lib/glide";
import { cn } from "../lib/utils";
import { Button } from "./button";
import { useFormatLocale, useLabels } from "./locale-provider";

/*
 * Page controls for a list or table.
 *
 *   <Pagination page={page()} pageCount={12} onPageChange={setPage} />
 *
 * Prev / next and a window of page numbers with ellipses (1 … 4 5 6 … 12). The number slots keep a
 * fixed count and one width, so the row does not jump from page to page. `compact="auto"` drops the
 * numbers whenever the row is too narrow. Compose PaginationSummary ("21–30 of 248") and
 * PaginationPageSize (rows per page) around it for a table footer.
 *
 * `size` steps the buttons along the Button scale: sm 24px, default 28px (the toolbar size), lg 32px.
 */

export type PaginationSize = "sm" | "default" | "lg";

const SIZES = {
  sm: { button: "icon-xs", gap: "size-6", num: "min-w-6 px-1 text-ui-xs", select: "h-6 text-ui-xs" },
  default: { button: "icon-sm", gap: "size-7", num: "min-w-7 px-1.5 text-ui", select: "h-7 text-ui" },
  lg: { button: "icon", gap: "size-8", num: "min-w-8 px-2 text-ui", select: "h-8 text-ui" },
} as const;

/** Page numbers to show: first, last, `siblings` around the current page, "…" for gaps. */
export function getPageRange(page: number, pageCount: number, siblings = 1): (number | "ellipsis")[] {
  const total = siblings * 2 + 5;
  if (pageCount <= total) return Array.from({ length: pageCount }, (_, i) => i + 1);
  const left = Math.max(page - siblings, 2);
  const right = Math.min(page + siblings, pageCount - 1);
  const count = 3 + siblings * 2;
  if (left <= 3) return [...Array.from({ length: count }, (_, i) => i + 1), "ellipsis", pageCount];
  if (right >= pageCount - 2) return [1, "ellipsis", ...Array.from({ length: count }, (_, i) => pageCount - count + i + 1)];
  return [1, "ellipsis", ...Array.from({ length: right - left + 1 }, (_, i) => left + i), "ellipsis", pageCount];
}

export type PaginationProps = Omit<JSX.HTMLAttributes<HTMLElement>, "children"> & {
  /** 1-based current page. */
  page: number;
  pageCount: number;
  onPageChange: (page: number) => void;
  /** Pages either side of the current one. Default 1. */
  siblings?: number;
  /** Hide the numbers (prev / next and "Page 2 of 9" only). `"auto"` fills the container and hides them only while it is too narrow. */
  compact?: boolean | "auto";
  /** While rows load: shown, but nothing can be pressed. */
  disabled?: boolean;
  size?: PaginationSize;
};

export function Pagination(props: PaginationProps) {
  const labels = useLabels("pagination");
  const rest = omit(props, "class", "page", "pageCount", "onPageChange", "siblings", "compact", "disabled", "size", "aria-label");
  const size = () => props.size ?? "default";
  const dims = () => SIZES[size()];
  const count = () => Math.max(1, Math.floor(props.pageCount) || 1);
  const current = () => Math.min(Math.max(1, Math.floor(props.page) || 1), count());
  const range = createMemo(() => getPageRange(current(), count(), props.siblings ?? 1));
  // Every number slot is as wide as the last page's number, so the row keeps its width.
  const digits = () => String(count()).length;
  const [tight, setTight] = createSignal(false);
  const compact = () => props.compact === true || (props.compact === "auto" && tight());
  let nav!: HTMLElement;
  let list: HTMLUListElement | undefined;

  function go(p: number, focus?: boolean) {
    if (props.disabled) return;
    const next = Math.min(Math.max(1, p), count());
    if (next === current()) return;
    props.onPageChange(next);
    // Focus follows the page to where its number is now.
    if (focus) requestAnimationFrame(() => nav.querySelector<HTMLElement>(`[data-page="${next}"]`)?.focus());
  }

  onSettled(() => {
    if (props.compact !== "auto") return;
    // The row's natural width, measured while the numbers show; the nav itself fills the container.
    let full = 0;
    const measure = () => {
      if (list && !tight()) {
        const kids = Array.from(nav.children) as HTMLElement[];
        full = kids.reduce((w, k) => w + k.getBoundingClientRect().width, 0) + 4 * (kids.length - 1);
      }
      setTight(full > nav.clientWidth + 1);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(nav);
    return () => ro.disconnect();
  });

  const arrow = (dir: -1 | 1) => {
    const off = () => props.disabled || (dir < 0 ? current() <= 1 : current() >= count());
    return (
      <Button
        variant="ghost"
        size={dims().button}
        aria-label={dir < 0 ? labels().previousPage : labels().nextPage}
        // aria-disabled, not disabled: the arrow keeps focus at the first or last page.
        aria-disabled={off() ? "true" : undefined}
        class="aria-disabled:cursor-default aria-disabled:opacity-64 aria-disabled:hover:bg-transparent"
        onClick={() => !off() && go(current() + dir)}
      >
        {dir < 0 ? <ChevronLeftIcon class="rtl:rotate-180" /> : <ChevronRightIcon class="rtl:rotate-180" />}
      </Button>
    );
  };

  return (
    <nav
      ref={nav}
      data-slot="pagination"
      data-size={size()}
      data-disabled={props.disabled ? "" : undefined}
      aria-label={props["aria-label"] ?? labels().pagination}
      aria-busy={props.disabled ? "true" : undefined}
      class={cn("flex min-w-0 max-w-full items-center gap-1", props.compact === "auto" && "w-full", props.class)}
      {...rest}
    >
      {arrow(-1)}
      <Show
        when={!compact()}
        fallback={
          <span class={cn("px-2 whitespace-nowrap text-muted-foreground tabular-nums", size() === "sm" ? "text-ui-xs" : "text-ui")} aria-live="polite">
            {labels().pageOf(current(), count())}
          </span>
        }
      >
        <ul ref={list} class="relative isolate flex min-w-0 items-center justify-center gap-0.5">
          <For each={range()}>
            {(p) =>
              p === "ellipsis" ? (
                <li aria-hidden="true" class={cn("grid place-items-center text-muted-foreground [&_svg]:size-3.5", dims().gap)}>
                  <MoreHorizontalIcon />
                </li>
              ) : (
                <li>
                  <Button
                    variant="ghost"
                    size={dims().button}
                    data-page={p}
                    aria-label={labels().page(p)}
                    aria-current={p === current() ? "page" : undefined}
                    disabled={props.disabled}
                    onClick={() => go(p, true)}
                    style={{ "min-width": `calc(${digits()}ch + 1rem)` }}
                    // The current page reads as selected: the neutral row-active fill.
                    class={cn("w-auto tabular-nums aria-[current=page]:bg-fill-active aria-[current=page]:text-foreground in-data-glide:aria-[current=page]:bg-transparent!", dims().num)}
                  >
                    {p}
                  </Button>
                </li>
              )
            }
          </For>
          <PageMarker />
        </ul>
      </Show>
      {arrow(1)}
    </nav>
  );
}

export type PaginationSummaryProps = Omit<JSX.HTMLAttributes<HTMLParagraphElement>, "children"> & {
  page: number;
  pageSize: number;
  total: number;
  /** Noun after the range. Default "results" from the locale. */
  noun?: string;
};

/** "21–30 of 248 results", announced politely as it changes. */
export function PaginationSummary(props: PaginationSummaryProps) {
  const labels = useLabels("pagination");
  const rest = omit(props, "class", "page", "pageSize", "total", "noun");
  const locale = useFormatLocale();
  const text = () => {
    const noun = props.noun ?? labels().results;
    const from = props.total === 0 ? 0 : (props.page - 1) * props.pageSize + 1;
    const to = Math.min(props.total, props.page * props.pageSize);
    const nf = new Intl.NumberFormat(locale());
    return props.total === 0 ? labels().noItems(noun) : labels().itemRange(nf.format(from), nf.format(to), nf.format(props.total), noun);
  };
  return (
    <p data-slot="pagination-summary" aria-live="polite" class={cn("text-ui text-muted-foreground tabular-nums", props.class)} {...rest}>
      {text()}
    </p>
  );
}

export type PaginationPageSizeProps = {
  value: number;
  onChange: (size: number) => void;
  options?: number[];
  /** Visible label. Default "Rows per page" from the locale. */
  label?: string;
  /** Matches Pagination's `size`. */
  size?: PaginationSize;
  disabled?: boolean;
  class?: string;
};

/** Rows-per-page choice: a native select, so phones open their own picker. */
export function PaginationPageSize(props: PaginationPageSizeProps) {
  const labels = useLabels("pagination");
  const id = createUniqueId();
  const size = () => props.size ?? "default";
  return (
    <div
      data-slot="pagination-page-size"
      data-size={size()}
      class={cn("flex items-center gap-2 text-muted-foreground", size() === "sm" ? "text-ui-xs" : "text-ui", props.class)}
    >
      <label for={id} class="whitespace-nowrap">
        {props.label ?? labels().rowsPerPage}
      </label>
      <span class="relative inline-flex">
        <select
          id={id}
          value={String(props.value)}
          disabled={props.disabled}
          onChange={(e) => props.onChange(Number(e.currentTarget.value))}
          class={cn(
            "cursor-pointer appearance-none rounded-control bg-secondary ps-2.5 pe-7 text-foreground tabular-nums outline-none hover:bg-foreground/6 focus-key:focus-border disabled:pointer-events-none disabled:opacity-64",
            SIZES[size()].select,
          )}
        >
          <For each={props.options ?? [10, 20, 50]}>{(o) => <option value={String(o)}>{o}</option>}</For>
        </select>
        <ChevronDownIcon class="pointer-events-none absolute end-2 top-1/2 size-3.5 -translate-y-1/2 opacity-70" />
      </span>
    </div>
  );
}

/** The current-page fill: one surface that springs to the new page instead of jumping. */
function PageMarker() {
  let el!: HTMLLIElement;
  onSettled(() => {
    const list = el.parentElement;
    if (!list) return;
    list.dataset.glide = "";
    const stop = trackSelected(list, el, () => list.querySelector<HTMLElement>('[aria-current="page"]'), ["aria-current"]);
    return () => {
      stop();
      delete list.dataset.glide;
    };
  });
  return <li ref={el} aria-hidden="true" data-slot="pagination-marker" class="pointer-events-none absolute top-0 left-0 -z-10 rounded-control bg-fill-active opacity-0" />;
}
