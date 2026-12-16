import { Calendar } from "@ashlar-ui/ui/components/calendar";

export default function CalendarDisabledDays() {
  const today = new Date();
  const max = new Date(today.getFullYear(), today.getMonth() + 2, 0);
  return (
    <div class="surface-card p-4">
      <Calendar
        min={today}
        max={max}
        weekStartsOn={1}
        isDateDisabled={(d) => d.getDay() === 0 || d.getDay() === 6}
        aria-label="Delivery day"
      />
    </div>
  );
}
