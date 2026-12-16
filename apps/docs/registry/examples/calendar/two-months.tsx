import { createSignal } from "solid-js";
import { Calendar, type DateRange } from "@ashlar-ui/ui/components/calendar";

export default function CalendarTwoMonths() {
  const today = new Date();
  const [range, setRange] = createSignal<DateRange>({ from: today, to: new Date(today.getFullYear(), today.getMonth(), today.getDate() + 9) });
  const fmt = (d?: Date) => (d ? d.toLocaleDateString("en-US", { month: "short", day: "numeric" }) : "…");
  return (
    <div class="flex flex-col items-center gap-3 surface-card p-4">
      <Calendar mode="range" numberOfMonths={2} value={range()} onChange={setRange} />
      <p class="text-ui-sm text-muted-foreground">{fmt(range().from)} – {fmt(range().to)}</p>
    </div>
  );
}
