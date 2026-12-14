import { createSignal } from "solid-js";

import { RefreshIcon } from "@ashlar-ui/ui/icons"
import { Badge } from "@ashlar-ui/ui/components/badge"
import { Button } from "@ashlar-ui/ui/components/button"
import { SegmentedControl } from "@ashlar-ui/ui/components/segmented-control"
import type { TableColumn } from "@ashlar-ui/ui/components/table"
import { AsyncTable, type AsyncPage, type AsyncStatus, type AsyncTableHandle } from "@ashlar-ui/ui/components/table-async"

type Level = "all" | "warn" | "error"
type LogEvent = { id: string; time: string; service: string; level: "info" | "warn" | "error"; message: string; latency: number }

const PAGE_SIZE = 40
const PAGES = 8
const SERVICES = ["api-gateway", "billing", "auth", "search", "notifier", "media"]
const MESSAGES = [
  "Request completed",
  "Cache miss, fetched from origin",
  "Retrying upstream call",
  "Token refreshed",
  "Slow query detected",
  "Webhook delivered",
  "Rate limit approaching",
  "Upstream returned 502",
]

/** Seeded per page, so every reload returns the same rows. */
function seeded(seed: number) {
  let s = seed >>> 0
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0
    return s / 4294967296
  }
}

function makePage(page: number): LogEvent[] {
  const rand = seeded(page * 7919 + 17)
  return Array.from({ length: PAGE_SIZE }, (_, i) => {
    const n = page * PAGE_SIZE + i
    const minutes = n * 3 + Math.floor(rand() * 3)
    const hh = String(23 - (Math.floor(minutes / 60) % 24)).padStart(2, "0")
    const mm = String(59 - (minutes % 60)).padStart(2, "0")
    const roll = rand()
    return {
      id: `evt_${(n + 1).toString(36).padStart(4, "0")}`,
      time: `${hh}:${mm}`,
      service: SERVICES[Math.floor(rand() * SERVICES.length)],
      level: roll > 0.9 ? "error" : roll > 0.72 ? "warn" : "info",
      message: MESSAGES[Math.floor(rand() * MESSAGES.length)],
      latency: Math.round(20 + rand() ** 3 * 1800),
    }
  })
}

/** Pretend API: ~0.9s per page, 8 pages; `level` keeps warnings and errors, or errors only. */
function fetchEvents(page: number, level: Level, signal: AbortSignal): Promise<AsyncPage<LogEvent>> {
  return new Promise((resolve, reject) => {
    const onAbort = () => {
      clearTimeout(timer)
      reject(new DOMException("Aborted", "AbortError"))
    }
    const timer = setTimeout(() => {
      signal.removeEventListener("abort", onAbort)
      const rows = makePage(page).filter((r) => level === "all" || r.level === "error" || (level === "warn" && r.level === "warn"))
      resolve({ rows, hasMore: page < PAGES - 1 })
    }, page === 0 ? 1400 : 900)
    signal.addEventListener("abort", onAbort, { once: true })
  })
}

const levelVariant = { info: "outline", warn: "warning-soft", error: "destructive-soft" } as const

const columns: TableColumn<LogEvent>[] = [
  { key: "time", header: "Time", width: 80, cell: (r) => <span class="font-mono text-ui-xs text-muted-foreground">{r.time}</span> },
  { key: "level", header: "Level", width: 90, cell: (r) => <Badge size="sm" variant={levelVariant[r.level]}>{r.level}</Badge> },
  { key: "service", header: "Service", width: 130, cell: (r) => <span class="font-medium">{r.service}</span> },
  { key: "message", header: "Message", width: 240, grow: true, cell: (r) => <span class="text-muted-foreground">{r.message}</span> },
  {
    key: "latency",
    header: "Latency",
    width: 100,
    align: "right",
    sortable: true,
    cell: (r) => <span class={r.latency > 800 ? "text-warning-text" : undefined}>{r.latency} ms</span>,
  },
]

export default function TableAsyncDemo() {
  const [level, setLevel] = createSignal<Level>("all")
  const [status, setStatus] = createSignal<{ status: AsyncStatus; count: number } | null>(null)
  let table: AsyncTableHandle | undefined

  return (
    <div class="flex w-[min(48rem,calc(100vw-4rem))] flex-col gap-3">
      <div class="flex h-8 items-center justify-between gap-3 px-1 text-ui text-muted-foreground">
        <div class="flex items-center gap-3">
          <SegmentedControl
            ariaLabel="Level"
            size="sm"
            value={level()}
            onChange={setLevel}
            options={[
              { value: "all", label: "All" },
              { value: "warn", label: "Warn+" },
              { value: "error", label: "Errors" },
            ]}
          />
          <span aria-live="polite" class="tabular-nums">
            {status() ? `${status()!.count} loaded` : "connecting…"}
          </span>
        </div>
        <Button size="xs" variant="secondary" onClick={() => table?.reload()} disabled={!status() || status()!.status === "refreshing"}>
          <RefreshIcon data-icon="inline-start" />
          Reload
        </Button>
      </div>
      <AsyncTable
        ref={(handle) => (table = handle)}
        aria-label="Event log"
        columns={columns}
        loadPage={(page, signal) => fetchEvents(page, level(), signal)}
        getRowId={(row) => row.id}
        onStatusChange={(s, count) => setStatus({ status: s, count })}
        rowHeight={40}
        height={380}
        reorderable
      />
    </div>
  );
}
