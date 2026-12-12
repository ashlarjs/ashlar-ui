import { createSignal } from "solid-js";
import { EventCalendar, type CalendarEvent } from "@ashlar-ui/ui/components/event-calendar";

const day = (offset: number, h = 0, m = 0) => {
  const d = new Date();
  return new Date(d.getFullYear(), d.getMonth(), d.getDate() + offset, h, m);
};

export default function EventCalendarMonth() {
  const [events, setEvents] = createSignal<CalendarEvent[]>([
    { id: "a", title: "Sprint 14", start: day(-3), end: day(5), allDay: true, color: 1 },
    { id: "b", title: "Board meeting", start: day(0, 14), end: day(0, 16), color: 3 },
    { id: "c", title: "Hiring panel", start: day(0, 10), end: day(0, 11), color: 4 },
    { id: "d", title: "Payroll", start: day(0, 9), end: day(0, 9, 30), color: 6, recurrence: { freq: "monthly" } },
    { id: "h", title: "Gym", start: day(-1, 7), end: day(-1, 8), color: 5, recurrence: { freq: "weekly", interval: 2, byWeekday: [2, 4] } },
    { id: "e", title: "Release notes due", start: day(0, 17), end: day(0, 17, 30), color: 2 },
    { id: "f", title: "Dentist", start: day(2, 8), end: day(2, 9), color: 5 },
    { id: "g", title: "Conference", start: day(9), end: day(12), allDay: true, color: 7 },
  ]);
  return (
    <EventCalendar
      label="Month"
      defaultView="month"
      views={["month", "agenda"]}
      events={events()}
      onEventsChange={setEvents}
      class="h-[34rem] w-[60rem] max-w-full"
    />
  );
}
