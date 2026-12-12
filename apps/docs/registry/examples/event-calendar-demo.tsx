import { createSignal } from "solid-js";
import { EventCalendar, type CalendarEvent } from "@ashlar-ui/ui/components/event-calendar";

/** A date this week: `day` 0–6 from Sunday, at `h`:`m`. */
const at = (day: number, h: number, m = 0) => {
  const d = new Date();
  return new Date(d.getFullYear(), d.getMonth(), d.getDate() - d.getDay() + day, h, m);
};

export default function EventCalendarDemo() {
  const [events, setEvents] = createSignal<CalendarEvent[]>([
    { id: "1", title: "Team standup", start: at(1, 9), end: at(1, 9, 30), color: 1, recurrence: { freq: "weekly", byWeekday: [1, 2, 3, 4, 5] } },
    { id: "2", title: "Design review", start: at(1, 11), end: at(1, 12, 30), color: 3, location: "Room 4B" },
    { id: "3", title: "Lunch with Priya", start: at(2, 12, 30), end: at(2, 13, 30), color: 5 },
    { id: "4", title: "Quarterly planning", start: at(3, 10), end: at(3, 13), color: 2, location: "Main hall" },
    { id: "5", title: "1:1 with Sam", start: at(3, 11), end: at(3, 11, 45), color: 4 },
    { id: "6", title: "Customer call", start: at(4, 15), end: at(4, 16), color: 6 },
    { id: "7", title: "Offsite", start: at(4, 0), end: at(6, 0), allDay: true, color: 7 },
    { id: "8", title: "Ship v2.4", start: at(5, 0), end: at(6, 0), allDay: true, color: 2 },
  ]);
  let n = 0;
  return (
    <EventCalendar
      label="Team calendar"
      events={events()}
      onEventsChange={setEvents}
      onSelectSlot={(slot) => setEvents((list) => [...list, { id: `new-${++n}`, title: "New event", ...slot, color: 8 }])}
      class="h-[36rem] w-[60rem] max-w-full"
    />
  );
}
