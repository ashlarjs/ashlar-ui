import type { JSX } from "@solidjs/web";
import { createEffect, createMemo, createSignal, omit, untrack } from "solid-js";
import { CheckCircleIcon, RefreshIcon } from "../icons";
import { Button } from "./button";
import { Table, TableLoadingFooter, type TableHandle, type TableProps } from "./table";

/*
 * A table that loads on demand: skeleton rows while the first page arrives, then the next page
 * each time the virtualized list nears its end, with a loading band under the last row, a retry
 * band on failure and a quiet end-of-list note. Sorting, selection, resize and reorder all work
 * over whatever has loaded.
 *
 *   <AsyncTable aria-label="Events" columns={columns} loadPage={(page, signal) => api.events(page, signal)} />
 */

export type AsyncPage<T> = {
  rows: readonly T[];
  /** False once the last page has arrived. */
  hasMore: boolean;
};

export type AsyncStatus = "loading" | "idle" | "error" | "done";

export type LoadPage<T> = (page: number, signal: AbortSignal) => Promise<AsyncPage<T>>;

export type AsyncPages<T> = {
  rows: () => T[];
  status: () => AsyncStatus;
  error: () => unknown;
  /** Number of pages received. */
  pages: () => number;
  loadMore: () => void;
  retry: () => void;
  reload: () => void;
};

type PagesState<T> = { rows: T[]; pages: number; status: AsyncStatus; error: unknown };

/**
 * Page-by-page loader: fetches page 0 at once (and again whenever `resetKey()` changes), then one
 * page per `loadMore`. Responses that arrive after a reload are dropped and in-flight requests
 * are aborted. `loadPage` is read at call time, so it may read signals.
 */
export function createAsyncPages<T>(loadPage: LoadPage<T>, resetKey?: () => unknown): AsyncPages<T> {
  const [state, setState] = createSignal<PagesState<T>>({ rows: [], pages: 0, status: "loading", error: null });
  let generation = 0;
  let controller: AbortController | null = null;
  let busy = false;

  const fetchPage = (page: number, replace: boolean) => {
    const gen = replace ? ++generation : generation;
    controller?.abort();
    const ac = new AbortController();
    controller = ac;
    busy = true;
    setState((s) => ({ ...s, ...(replace ? { rows: [], pages: 0 } : null), status: "loading", error: null }));
    untrack(() => loadPage(page, ac.signal)).then(
      (result) => {
        if (gen !== generation || ac.signal.aborted) return;
        busy = false;
        setState((s) => ({
          rows: replace ? result.rows.slice() : s.rows.concat(result.rows),
          pages: page + 1,
          status: result.hasMore ? "idle" : "done",
          error: null,
        }));
      },
      (error: unknown) => {
        if (gen !== generation || ac.signal.aborted) return;
        busy = false;
        setState((s) => ({ ...s, status: "error", error }));
      },
    );
  };

  createEffect(
    () => resetKey?.(),
    () => {
      fetchPage(0, true);
      return () => controller?.abort();
    },
  );

  const pages = () => state().pages;
  const status = () => state().status;
  return {
    rows: () => state().rows,
    status,
    error: () => state().error,
    pages,
    loadMore: () => {
      if (busy || untrack(status) !== "idle") return;
      fetchPage(untrack(pages), false);
    },
    retry: () => {
      if (busy) return;
      const p = untrack(pages);
      fetchPage(p, p === 0);
    },
    reload: () => fetchPage(0, true),
  };
}

export type AsyncTableLabels = {
  couldNotLoadMore: string;
  retry: string;
  couldNotLoad: string;
  tryAgain: string;
  allRowsLoaded: (count: string) => string;
};

const ASYNC_LABELS: AsyncTableLabels = {
  couldNotLoadMore: "Couldn't load more rows.",
  retry: "Retry",
  couldNotLoad: "Couldn't load this table.",
  tryAgain: "Try again",
  allRowsLoaded: (n) => `All ${n} rows loaded`,
};

export type AsyncTableProps<T> = Omit<TableProps<T>, "data" | "loading" | "onEndReached" | "footer"> & {
  /** Fetch one page; reject to show the retry band. Honour `signal` to cancel. */
  loadPage: LoadPage<T>;
  /** Change to throw away loaded pages and start again (e.g. a new filter). */
  resetKey?: unknown;
  /** Shown under the last row once every page is in. Pass `null` to hide. */
  endMessage?: JSX.Element | ((count: number) => JSX.Element);
  onStatusChange?: (status: AsyncStatus, rowCount: number) => void;
  /** Words for the retry, error and end bands; English by default. */
  asyncLabels?: Partial<AsyncTableLabels>;
};

export function AsyncTable<T>(props: AsyncTableProps<T>) {
  const rest = omit(props, "loadPage", "resetKey", "endMessage", "onStatusChange", "asyncLabels", "ref", "emptyState");
  const words = createMemo(() => ({ ...ASYNC_LABELS, ...props.asyncLabels }));
  const pages = createAsyncPages<T>((page, signal) => props.loadPage(page, signal), () => props.resetKey);

  let inner: TableHandle | undefined;
  const forward = (handle: TableHandle) => {
    inner = handle;
    const ref = untrack(() => props.ref);
    if (typeof ref === "function") ref(handle);
  };

  createEffect(
    () => [pages.status(), pages.rows().length] as const,
    ([status, count]) => {
      untrack(() => props.onStatusChange)?.(status, count);
    },
  );

  // Jump back to the top when a reload starts from scratch.
  createEffect(
    () => props.resetKey,
    (_key, prev) => {
      if (prev !== undefined) inner?.scrollToTop("auto");
    },
  );

  const footer = createMemo<JSX.Element>(() => {
    const status = pages.status();
    const count = pages.rows().length;
    if (status === "loading" && count > 0) return <TableLoadingFooter />;
    if (status === "error") {
      return (
        <div role="alert" class="flex h-full items-center justify-center gap-3 text-ui text-muted-foreground">
          {words().couldNotLoadMore}
          <Button size="xs" variant="secondary" onClick={() => (count ? pages.retry() : pages.reload())}>
            <RefreshIcon data-icon="inline-start" />
            {words().retry}
          </Button>
        </div>
      );
    }
    if (status === "done" && props.endMessage !== null) {
      const end = props.endMessage;
      if (typeof end === "function") return end(count);
      if (end !== undefined) return end;
      return (
        <div class="flex h-full items-center justify-center gap-1.5 text-ui-sm text-muted-foreground">
          <CheckCircleIcon class="size-3.5 text-success-text" />
          {words().allRowsLoaded(count.toLocaleString("en-US"))}
        </div>
      );
    }
    return undefined;
  });

  return (
    <Table<T>
      {...rest}
      ref={forward}
      data={pages.rows()}
      loading={pages.status() === "loading"}
      onEndReached={pages.loadMore}
      footer={footer()}
      emptyState={
        pages.status() === "error" ? (
          <div role="alert" class="flex flex-col items-center gap-3">
            {words().couldNotLoad}
            <Button size="sm" variant="secondary" onClick={pages.reload}>
              <RefreshIcon data-icon="inline-start" />
              {words().tryAgain}
            </Button>
          </div>
        ) : (
          props.emptyState
        )
      }
    />
  );
}
