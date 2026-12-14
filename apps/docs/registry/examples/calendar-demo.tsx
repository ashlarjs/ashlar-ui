import { createSignal } from "solid-js";
import { Calendar } from "@ashlar-ui/ui/components/calendar";

export default function CalendarDemo(props: {
  locale?: string;
  labels?: { previousMonth: string; nextMonth: string; empty: string };
} = {}) {
  const [date, setDate] = createSignal<Date | null>(new Date());
  const format = props.locale ? new Intl.DateTimeFormat(props.locale, { dateStyle: "full" }) : undefined;
  const selected = () => {
    const day = date();
    if (!day) return props.labels?.empty ?? "No date";
    return format ? format.format(day) : day.toDateString();
  };
  return (
    <div class="flex flex-col items-center gap-3 surface-card p-4">
      <Calendar value={date()} onChange={setDate} locale={props.locale} labels={props.labels} />
      <p class="text-ui-sm text-muted-foreground" aria-live="polite">{selected()}</p>
    </div>
  );
}
