import { createSignal } from "solid-js";
import { Calendar } from "@ashlar-ui/ui/components/calendar";

export default function CalendarDemo() {
  const [date, setDate] = createSignal<Date | null>(new Date());
  return (
    <div class="flex flex-col items-center gap-3">
      <Calendar value={date()} onChange={setDate} />
      <p class="text-ui-sm text-muted-foreground">{date() ? date()!.toDateString() : "No date"}</p>
    </div>
  );
}
