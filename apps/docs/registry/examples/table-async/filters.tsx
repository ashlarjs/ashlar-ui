import { createSignal, For } from "solid-js";

import { Button } from "@ashlar-ui/ui/components/button"
import type { TableColumn } from "@ashlar-ui/ui/components/table"
import { AsyncTable, type AsyncPage } from "@ashlar-ui/ui/components/table-async"

type Listing = { id: string; title: string; city: string; price: number }

const CITIES = ["All", "Lisbon", "Kyoto", "Oslo"] as const
const TITLES = ["Sunny studio", "Loft by the river", "Quiet garden flat", "Top-floor one-bed", "Townhouse room"]
const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 })

const columns: TableColumn<Listing>[] = [
  { key: "title", header: "Listing", width: 220, grow: true },
  { key: "city", header: "City", width: 110 },
  { key: "price", header: "Per night", width: 110, align: "right", sortable: true, cell: (r) => <span class="tabular-nums">{usd.format(r.price)}</span> },
]

export default function TableAsyncFilters() {
  const [city, setCity] = createSignal<(typeof CITIES)[number]>("All")

  // `city()` is read before the first await, so changing it asks for page 0 again.
  const loadPage = async (page: number, signal: AbortSignal): Promise<AsyncPage<Listing>> => {
    const current = city()
    await new Promise<void>((resolve, reject) => {
      const t = setTimeout(resolve, 600)
      signal.addEventListener("abort", () => {
        clearTimeout(t)
        reject(new DOMException("Aborted", "AbortError"))
      })
    })
    const pool = current === "All" ? CITIES.slice(1) : [current]
    return {
      rows: Array.from({ length: 20 }, (_, i) => {
        const n = page * 20 + i
        return { id: `${current}-${n}`, title: TITLES[n % TITLES.length], city: pool[n % pool.length], price: 60 + ((n * 37) % 180) }
      }),
      hasMore: page < 2,
    }
  }

  return (
    <div class="flex w-[min(42rem,calc(100vw-4rem))] flex-col gap-3">
      <div class="flex gap-1">
        <For each={CITIES}>
          {(c) => (
            <Button size="xs" variant={c === city() ? "secondary" : "ghost"} aria-pressed={c === city() ? "true" : "false"} onClick={() => setCity(c)}>
              {c}
            </Button>
          )}
        </For>
      </div>
      <AsyncTable
        aria-label="Listings"
        columns={columns}
        loadPage={loadPage}
        getRowId={(r) => r.id}
        endMessage={(count) => (
          <div class="flex h-full items-center justify-center text-ui-xs text-muted-foreground tabular-nums">
            {count} stays in {city() === "All" ? "all cities" : city()}
          </div>
        )}
        height={300}
      />
    </div>
  );
}
