import type { JSX } from "@solidjs/web";
import {
  type Accessor,
  type SourceAccessor,
  Loading,
  action,
  affects,
  createEffect,
  createMemo,
  createSignal,
  isPending,
  latest,
  omit,
  Show,
  onCleanup,
  onFlush,
  refresh,
  untrack,
} from "solid-js";
import { CheckCircleIcon, RefreshIcon } from "../icons";
import { Button } from "./button";
import { Progress } from "./progress";
import { Table, TableLoadingFooter, type TableHandle, type TableProps } from "./table";

/*
 * A table that loads page by page, built on Solid 2's async graph rather than a hand-written
 * state machine:
 *
 * - Page 0 is an async memo. Signals `loadPage` reads before its first `await` are its
 *   dependencies, so a new filter or sort asks for page 0 again without a reset key.
 * - Later pages come through one long-lived "tail" memo. Because it already holds a value, asking
 *   it for the next page makes it pending rather than loading: the rows on screen stay live and
 *   `isPending` drives the loading band. A memo folds each page that lands into the row list.
 * - While page 0 is asked again, the previous rows stay on screen (the graph holds them), dimmed,
 *   with a thin progress line.
 * - A superseded response is dropped by the graph; the request itself is aborted in the cleanup
 *   of the memo that started it.
 * - The first load sits behind `<Loading>`, which shows skeleton rows.
 *
 *   <AsyncTable
 *     aria-label="Events"
 *     columns={columns}
 *     loadPage={(page, signal) => api.events({ page, level: level() }, signal)}
 *   />
 */

export type AsyncPage<T> = {
  rows: readonly T[];
  /** False once the last page has arrived. */
  hasMore: boolean;
};

/**
 * Fetch one page. Signals read before the first `await` while fetching page 0 restart the list
 * when they change; reads after an `await` are not tracked.
 */
export type LoadPage<T> = (page: number, signal: AbortSignal) => Promise<AsyncPage<T>>;

/** `refreshing`: page 0 is being asked again; `loading-more`: a later page is on its way. */
export type AsyncStatus = "refreshing" | "loading-more" | "idle" | "error" | "done";

type PageResult<T> = { ok: true; rows: readonly T[]; hasMore: boolean } | { ok: false; error: unknown };
type Tail<T> = { page: number; result: PageResult<T> } | null;
type Fold<T> = {
  /** The page-0 result these rows grew from; a new one starts the fold again. */
  first: PageResult<T>;
  /** The last tail result folded in or skipped. */
  seen: Tail<T>;
  rows: T[];
  pages: number;
  failed: boolean;
  error: unknown;
  done: boolean;
};

export type AsyncPages<T> = {
  /** Every row loaded so far. Suspends until page 0 lands, so read it under `<Loading>`. */
  rows: Accessor<T[]>;
  status: Accessor<AsyncStatus>;
  /** True while page 0 is being asked again; `rows` still holds the previous result. */
  refreshing: Accessor<boolean>;
  /** True while a later page, or a retry of one, is on its way. */
  loadingMore: Accessor<boolean>;
  /** Why the last page failed; `undefined` when it didn't. */
  error: Accessor<unknown>;
  /** Number of pages received. */
  pages: Accessor<number>;
  loadMore: () => void;
  retry: () => void;
  reload: () => void;
};

const settle = <T,>(request: Promise<AsyncPage<T>>): Promise<PageResult<T>> =>
  request.then(
    ({ rows, hasMore }) => ({ ok: true, rows, hasMore }),
    (error: unknown) => ({ ok: false, error }),
  );

/**
 * Loads page 0 at once and one more page per `loadMore`. Page 0 tracks what `loadPage` reads,
 * so it is asked again when that changes; later pages are dropped when page 0 lands again.
 */
export function createAsyncPages<T>(loadPage: LoadPage<T>): AsyncPages<T> {
  const first = createMemo(() => {
    const controller = new AbortController();
    onCleanup(() => controller.abort());
    return settle(loadPage(0, controller.signal));
  });

  // The page the tail asks for; 0 means none. A writable memo: back to 0 whenever page 0 lands again.
  const [cursor, setCursor] = createSignal(() => (first(), 0));
  const tail = createMemo(async (): Promise<Tail<T>> => {
    const page = cursor();
    if (page === 0) return null;
    const controller = new AbortController();
    onCleanup(() => controller.abort());
    // Untracked: a later page exists only until page 0 changes, so it reads the same values.
    const result = await settle(untrack(() => loadPage(page, controller.signal)));
    return { page, result };
  });

  const fold = createMemo<Fold<T>>((prev) => {
    const f = first();
    const t = tail();
    if (!prev || prev.first !== f) {
      // A new page 0: start again. Whatever the tail holds belongs to the old list.
      return f.ok
        ? { first: f, seen: t, rows: [...f.rows], pages: 1, failed: false, error: undefined, done: !f.hasMore }
        : { first: f, seen: t, rows: [], pages: 0, failed: true, error: f.error, done: false };
    }
    if (!t || t === prev.seen) return prev;
    if (t.page !== prev.pages) return { ...prev, seen: t };
    if (!t.result.ok) return { ...prev, seen: t, failed: true, error: t.result.error };
    return {
      first: f,
      seen: t,
      rows: prev.rows.concat(t.result.rows),
      pages: prev.pages + 1,
      failed: false,
      error: undefined,
      done: !t.result.hasMore,
    };
  });

  const refreshing = () => isPending(() => first());
  const loadingMore = () => !refreshing() && isPending(() => tail());

  // `refresh` alone re-asks quietly; `affects` makes the wait visible through `isPending`.
  const reask = action(function* (source: SourceAccessor<unknown>) {
    affects(source);
    refresh(source);
  });

  return {
    rows: () => fold().rows,
    refreshing,
    loadingMore,
    status: () => {
      if (refreshing()) return "refreshing";
      if (loadingMore()) return "loading-more";
      const s = fold();
      return s.failed ? "error" : s.done ? "done" : "idle";
    },
    error: () => fold().error,
    pages: () => fold().pages,
    // Each request lands in its own flush (`onFlush`): these are called from the table's scroll
    // effect and from clicks, and a write that starts async work holds every other write in its
    // frame, which would freeze the table (and its loading band) until the page arrived.
    loadMore: () => {
      const s = untrack(fold);
      if (s.failed || s.done || untrack(() => isPending(() => tail()))) return;
      onFlush(() => setCursor(s.pages));
    },
    retry: () => onFlush(() => void reask(untrack(fold).pages === 0 ? first : tail)),
    reload: () => onFlush(() => void reask(first)),
  };
}

export type AsyncTableLabels = {
  couldNotLoadMore: string;
  retry: string;
  couldNotLoad: string;
  tryAgain: string;
  refreshing: string;
  allRowsLoaded: (count: string) => string;
};

const ASYNC_LABELS: AsyncTableLabels = {
  couldNotLoadMore: "Couldn't load more rows.",
  retry: "Retry",
  couldNotLoad: "Couldn't load this table.",
  tryAgain: "Try again",
  refreshing: "Refreshing",
  allRowsLoaded: (n) => `All ${n} rows loaded`,
};

export type AsyncTableProps<T> = Omit<TableProps<T>, "data" | "loading" | "onEndReached" | "footer" | "ref"> & {
  /** Receives the table handle plus `reload`. */
  ref?: (handle: AsyncTableHandle) => void;
  /** Fetch one page; reject to show the retry band. Honour `signal` to cancel. Signals it reads for page 0 restart the list. */
  loadPage: LoadPage<T>;
  /** Shown under the last row once every page is in. Pass `null` to hide. */
  endMessage?: JSX.Element | ((count: number) => JSX.Element);
  onStatusChange?: (status: AsyncStatus, rowCount: number) => void;
  /** Words for the retry, error, refresh and end bands; English by default. */
  asyncLabels?: Partial<AsyncTableLabels>;
};

export type AsyncTableHandle = TableHandle & {
  /** Ask for page 0 again, keeping the current rows on screen until it lands. */
  reload: () => void;
};

export function AsyncTable<T>(props: AsyncTableProps<T>) {
  const rest = omit(props, "loadPage", "endMessage", "onStatusChange", "asyncLabels", "ref", "emptyState");
  const words = createMemo(() => ({ ...ASYNC_LABELS, ...props.asyncLabels }));
  const list = createAsyncPages<T>((page, signal) => props.loadPage(page, signal));

  let inner: TableHandle | undefined;
  const forward = (handle: TableHandle) => {
    inner = handle;
    const ref = untrack(() => props.ref);
    if (typeof ref === "function") ref({ ...handle, reload: list.reload });
  };

  createEffect(
    () => [list.status(), list.rows().length] as const,
    ([status, count]) => {
      untrack(() => props.onStatusChange)?.(status, count);
    },
  );

  // Jump back to the top when a new page 0 lands, not when it is asked for: the old rows stay put meanwhile.
  // Effects don't compare, so read the first row through a memo: its `===` check keeps a
  // load-more (same first row) from scrolling.
  const head = createMemo(() => list.rows()[0]);
  createEffect(head, (_first, prev) => {
    if (prev !== undefined) inner?.scrollToTop("auto");
  });

  const footer = createMemo<JSX.Element>(() => {
    if (list.loadingMore()) return <TableLoadingFooter />;
    const status = list.status();
    const count = list.rows().length;
    if (status === "error" && count > 0) {
      return (
        <div role="alert" class="flex h-full items-center justify-center gap-3 text-ui text-muted-foreground">
          {words().couldNotLoadMore}
          <Button size="xs" variant="secondary" onClick={list.retry}>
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
    <Loading fallback={<Table<T> {...rest} data={[]} loading emptyState={props.emptyState} />}>
      {/* Table reads its data while it sets up, where a value that is not there yet would throw
          instead of suspending. Reading it in `when` suspends to <Loading> until page 0 lands. */}
      <Show when={list.rows()}>
      <div
        data-slot="table-async"
        data-pending={list.refreshing() ? "" : undefined}
        aria-busy={list.refreshing() || list.loadingMore() ? "true" : undefined}
        class="relative [&_[data-slot=table-body]]:transition-opacity [&_[data-slot=table-body]]:duration-calm data-pending:[&_[data-slot=table-body]]:opacity-55"
      >
        <Table<T>
          {...rest}
          ref={forward}
          // Table is a synchronous view: give it the rows on screen, not the held async value. A
          // sync child that reads a held value in the frame where `isPending` flips (Table does,
          // to place its footer) holds that whole frame, loading band and dimming included.
          data={latest(() => list.rows())}
          loading={list.loadingMore()}
          onEndReached={list.loadMore}
          footer={footer()}
          emptyState={
            list.status() === "error" ? (
              <div role="alert" class="flex flex-col items-center gap-3">
                {words().couldNotLoad}
                <Button size="sm" variant="secondary" onClick={list.retry}>
                  <RefreshIcon data-icon="inline-start" />
                  {words().tryAgain}
                </Button>
              </div>
            ) : (
              props.emptyState
            )
          }
        />
        {list.refreshing() && (
          <Progress
            value={null}
            size="sm"
            aria-label={words().refreshing}
            class="pointer-events-none absolute inset-x-0 top-0 z-30 [&_[data-slot=progress-track]]:h-0.5 [&_[data-slot=progress-track]]:rounded-none [&_[data-slot=progress-track]]:bg-transparent"
          />
        )}
      </div>
      </Show>
    </Loading>
  );
}
