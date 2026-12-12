
import { Button } from "@ashlar-ui/ui/components/button"
import { Table, type TableColumn, type TableHandle } from "@ashlar-ui/ui/components/table"

type Reading = { id: string; minute: number; temp: number }

const readings: Reading[] = Array.from({ length: 1440 }, (_, i) => ({
  id: `r${i}`,
  minute: i,
  temp: Math.round((19 + 3 * Math.sin((i / 1440) * Math.PI * 2 - 1.8)) * 10) / 10,
}))

const time = (m: number) => `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`

const columns: TableColumn<Reading>[] = [
  { key: "minute", header: "Time", width: 120, cell: (r) => <span class="font-mono text-ui-xs">{time(r.minute)}</span> },
  { key: "temp", header: "Temperature", width: 160, grow: true, align: "right", cell: (r) => <span class="tabular-nums">{r.temp.toFixed(1)} °C</span> },
]

export default function TableScrollToIndex() {
  let table: TableHandle | undefined
  return (
    <div class="flex w-[min(28rem,calc(100vw-4rem))] flex-col gap-3">
      <div class="flex flex-wrap gap-2">
        <Button size="xs" variant="secondary" onClick={() => table?.scrollToIndex(720, { align: "center", behavior: "smooth" })}>
          Jump to noon
        </Button>
        <Button size="xs" variant="secondary" onClick={() => table?.scrollToIndex(1439, { align: "end" })}>
          Last reading
        </Button>
        <Button size="xs" variant="ghost" onClick={() => table?.scrollToTop("smooth")}>
          Top
        </Button>
      </div>
      <Table ref={(h) => (table = h)} aria-label="Thermostat log" data={readings} columns={columns} getRowId={(r) => r.id} rowHeight={36} height={280} />
    </div>
  );
}
