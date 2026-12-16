import { Calendar } from "@ashlar-ui/ui/components/calendar";

export default function CalendarLimits() {
  const today = new Date();
  const min = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  const max = new Date(today.getFullYear(), today.getMonth() + 1, today.getDate());
  return (
    <div class="surface-card p-4">
      <Calendar min={min} max={max} defaultValue={min} />
    </div>
  );
}
