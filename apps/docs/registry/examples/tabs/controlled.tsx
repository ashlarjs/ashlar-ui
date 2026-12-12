import { createSignal, For } from "solid-js"
import { Tabs, TabsList, TabsPanel, TabsTab } from "@ashlar-ui/ui/components/tabs"

const ranges = [
  { value: "day", label: "Day", total: "$412" },
  { value: "week", label: "Week", total: "$2,870" },
  { value: "month", label: "Month", total: "$11,940" },
]

export default function TabsControlled() {
  const [range, setRange] = createSignal("week")
  return (
    <Tabs value={range()} onChange={setRange} class="items-center">
      <TabsList>
        <For each={ranges}>{(r) => <TabsTab value={r.value}>{r.label}</TabsTab>}</For>
      </TabsList>
      <For each={ranges}>
        {(r) => (
          <TabsPanel value={r.value} class="flex flex-col items-center gap-1">
            <span class="text-2xl font-semibold tracking-tight tabular-nums">{r.total}</span>
            <span class="text-sm text-muted-foreground">Revenue this {r.value}</span>
          </TabsPanel>
        )}
      </For>
    </Tabs>
  );
}
