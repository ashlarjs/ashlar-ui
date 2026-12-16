import { Calendar } from "@ashlar-ui/ui/components/calendar";

export default function CalendarLocale() {
  return (
    <div class="flex flex-wrap justify-center gap-4">
      <div class="surface-card p-4">
        <Calendar locale="ja-JP" weekStartsOn={0} />
      </div>
      <div class="surface-card p-4">
        <Calendar locale="de-DE" weekStartsOn={1} showOutsideDays={false} />
      </div>
    </div>
  );
}
