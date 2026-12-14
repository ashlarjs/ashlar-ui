import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: [
    "Long lists that come from an API page by page: event logs, audit trails, search results",
    "Infinite scroll where people still sort, select and resize what has loaded",
    "Filtered or sorted server lists: changing a filter keeps the current rows on screen, dimmed, until the new ones land",
  ],
  whenNotToUse: [
    "Every row is already in memory: use [Table](/docs/table)",
    "People jump to page 7 or need a total up front: page on the server and render [Data Table](/docs/data-table) or Table directly",
  ],
  accessibility: [
    "The table sets `aria-busy` while a page loads or refreshes; the loading band is a `status` region and the refresh line is a labelled `progressbar`",
    "A failed page shows an `alert` band with a Retry button, so the failure is announced and reachable by keyboard",
    "Loading is driven by scroll position, not by hover, so keyboard and screen-reader scrolling load more rows too",
  ],
  usage: {
    imports: `import { AsyncTable } from "@/components/ui/table-async"`,
    code: `<AsyncTable
  aria-label="Events"
  columns={columns}
  loadPage={async (page, signal) => {
    // level() is read before the first await, so changing it asks for page 0 again
    const url = \`/api/events?page=\${page}&level=\${level()}\`
    const res = await fetch(url, { signal })
    return res.json() // { rows, hasMore }
  }}
/>`,
  },
  examples: [
    {
      id: "error-retry",
      title: "Error and Retry",
      description:
        "Use when the source can fail mid-list; page 3 fails once here, so scroll down.",
    },
    {
      id: "filters",
      title: "Filters and End Message",
      description: "Use when a filter feeds the request; the old rows stay, dimmed, until the new page 0 lands.",
    },
    {
      id: "create-async-pages",
      title: "createAsyncPages",
      description: "Use for paged lists that are not a table. Read `rows` under `<Loading>`: it suspends until page 0 lands.",
    },
  ],
  notes: [
    {
      title: "How it loads",
      body: "Each page is an async memo in Solid 2's graph. Signals `loadPage` reads before its first `await` while fetching page 0 are tracked, so changing them asks for page 0 again; there is no reset key. Until it lands, the graph holds the previous rows: the table dims them and shows a thin progress line, then scrolls to the top. Later pages are dropped when the new page 0 lands. A superseded response is discarded by the graph, and each request's `signal` is aborted when its page is dropped or asked again.",
    },
    {
      title: "Errors",
      body: "When `loadPage` rejects, a retry band replaces the footer, or a “Try again” empty state shows if page 0 failed. Retry asks for the failed page again.",
    },
    {
      title: "Reload",
      body: "The `ref` handle has `reload()`, which asks for page 0 again and keeps the current rows on screen until it lands.",
    },
    {
      title: "Styling",
      body: "While page 0 is being asked again, the wrapper (`data-slot=\"table-async\"`) carries `data-pending`.",
    },
    {
      title: "Related",
      body: "Built on [Table](/docs/table). See also [Table Editable](/docs/table-editable).",
    },
  ],
  api: [
    {
      name: "AsyncTable",
      description:
        "Table that loads page by page as the list nears its end. Takes every `Table` prop except `data`, `loading`, `onEndReached` and `footer`.",
      extends: "Table",
      extendsHref: "/docs/table",
      props: [
        {
          name: "loadPage",
          type: "(page: number, signal: AbortSignal) => Promise<AsyncPage<T>>",
          required: true,
          description:
            "Fetch one page; reject to show the retry footer. Honour `signal` to cancel. Signals read before the first `await` for page 0 restart the list when they change.",
        },
        {
          name: "ref",
          type: "(handle: AsyncTableHandle) => void",
          description: "Receives the Table handle plus `reload()`.",
        },
        {
          name: "endMessage",
          type: "JSX.Element | ((count: number) => JSX.Element)",
          description:
            "Replaces the end-of-list note shown once every page is in. Pass `null` to hide.",
        },
        {
          name: "onStatusChange",
          type: `(status: AsyncStatus, rowCount: number) => void`,
          description: "Called when the status (`refreshing`, `loading-more`, `idle`, `error` or `done`) or the row count changes, once page 0 has landed.",
        },
        {
          name: "asyncLabels",
          type: "Partial<AsyncTableLabels>",
          description:
            "Words for the retry, error, refresh and end-of-list bands; English by default. `labels` still sets the Table's own words.",
        },
      ],
    },
    {
      name: "AsyncPage",
      description: "What `loadPage` resolves to.",
      props: [
        {
          name: "rows",
          type: "readonly T[]",
          required: true,
          description: "The page's rows.",
        },
        {
          name: "hasMore",
          type: "boolean",
          required: true,
          description: "`false` once the last page has arrived.",
        },
      ],
    },
    {
      name: "createAsyncPages",
      description:
        "`createAsyncPages(loadPage)` fetches page 0 at once and again whenever a signal it read changes, then one page per `loadMore`. Returns accessors and actions:",
      props: [
        { name: "rows", type: "() => T[]", description: "Everything loaded so far. Suspends until page 0 lands, so read it under `<Loading>`." },
        { name: "status", type: "() => AsyncStatus", description: "`refreshing`, `loading-more`, `idle`, `error` or `done`." },
        { name: "refreshing", type: "() => boolean", description: "Page 0 is being asked again; `rows` still holds the previous result." },
        { name: "loadingMore", type: "() => boolean", description: "A later page, or a retry of one, is on its way." },
        { name: "error", type: "() => unknown", description: "Why the last page failed; `undefined` when it didn't." },
        { name: "pages", type: "() => number", description: "Number of pages received." },
        { name: "loadMore", type: "() => void", description: "Fetch the next page (ignored while one is on its way, after an error or at the end)." },
        { name: "retry", type: "() => void", description: "Ask for the page that failed again." },
        { name: "reload", type: "() => void", description: "Ask for page 0 again, keeping the current rows until it lands." },
      ],
    },
  ],
} satisfies ComponentDoc;
