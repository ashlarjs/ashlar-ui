import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: [
    "Scheduling: meetings, bookings, shifts or launches people plan around times.",
    "Reviewing a week or month at a glance, then rearranging it by dragging.",
  ],
  whenNotToUse: [
    "Picking a date or range in a form: use a calendar or date picker.",
    "Tasks with durations and dependencies across weeks: use a Gantt chart.",
  ],
  accessibility: [
    "Events are buttons named with their title and times; Enter opens them through onEventClick.",
    "Alt and the arrow keys move the focused event; Alt, Shift and Up or Down change its length. Each change is announced and focus stays on the event.",
    "Day numbers and headers are buttons that open that day.",
    "On touch, an event moves only after a short hold, so the grid still scrolls under a finger.",
    "Repeating events say how they repeat in their name, and moving one announces that every occurrence moved.",
  ],
  usage: {
    imports: `import { EventCalendar } from "@/components/ui/event-calendar"`,
    code: `<EventCalendar events={events()} onEventsChange={setEvents} onSelectSlot={openNewEvent} />`,
  },
  examples: [
    { id: "month", title: "Month", description: "Month and agenda only, with a monthly and a fortnightly series. Drag a chip to another day; busy days collapse into +N more." },
    { id: "read-only", title: "Read Only", description: "A single room's day, with working hours only." },
  ],
  notes: [
    {
      title: "Repeating events",
      body: "Give an event `recurrence: { freq, interval?, byWeekday?, count?, until?, exceptions? }`: daily, weekly (on chosen weekdays), monthly or yearly on the same date; months without that date are skipped. Dragging or moving any occurrence shifts the whole series, and a weekly rule's weekdays move with it. Callbacks receive occurrences with `occurrenceOf` set to the series id, while `onEventsChange` returns the series itself. To cancel one occurrence, add its date to `exceptions`.",
    },
  ],
  keyboard: [
    { keys: "Enter", action: "Open the focused event" },
    { keys: "Alt + ↑ ↓", action: "Move by the snap step (a week in month view)" },
    { keys: "Alt + ← →", action: "Move by a day" },
    { keys: "Alt + Shift + ↑ ↓", action: "Shorten or lengthen (week and day views)" },
    { keys: "Esc", action: "Cancel a drag" },
  ],
  api: [
    {
      name: "EventCalendar",
      props: [
        { name: "events", type: "T[]", description: "Each with id, title, start, end, and optional allDay, color (1–8 or a CSS colour), location and recurrence." },
        { name: "defaultEvents", type: "T[]" },
        { name: "onEventsChange", type: "(events: T[]) => void", description: "The whole list after a move or resize." },
        { name: "onEventChange", type: "(change: EventChange<T>) => void", description: "The single change: the event as it was and its new start, end and allDay." },
        { name: "onEventClick", type: "(event: T, element: HTMLElement) => void", description: "An event was clicked or activated from the keyboard. The element suits anchoring a popover." },
        { name: "onSelectSlot", type: "(slot: CalendarSlot) => void", description: "Empty time was clicked or dragged across (an empty month cell gives an all-day slot)." },
        { name: "view", type: '"month" | "week" | "day" | "agenda"' },
        { name: "defaultView", type: "EventCalendarView", default: '"week"' },
        { name: "onViewChange", type: "(view: EventCalendarView) => void" },
        { name: "views", type: "EventCalendarView[]", default: "all four", description: "Views offered in the switcher, in order." },
        { name: "date", type: "Date", description: "Any day in the shown range." },
        { name: "defaultDate", type: "Date", default: "today" },
        { name: "onDateChange", type: "(date: Date) => void" },
        { name: "weekStartsOn", type: "number", default: "0", description: "0 = Sunday … 6 = Saturday." },
        { name: "locale", type: "string", description: "BCP 47 locale for names and times." },
        { name: "startHour", type: "number", default: "0" },
        { name: "endHour", type: "number", default: "24" },
        { name: "scrollToHour", type: "number", default: "8", description: "Hour scrolled into view when week or day view opens." },
        { name: "hourHeight", type: "number", default: "48", description: "Pixel height of an hour." },
        { name: "snapMinutes", type: "number", default: "15", description: "Step for moving and resizing." },
        { name: "maxEventsPerDay", type: "number", default: "3", description: "Events per month cell before +N more." },
        { name: "agendaDays", type: "number", default: "14" },
        { name: "readOnly", type: "boolean", description: "No moving, resizing or new slots." },
        { name: "renderEvent", type: "(event: T, view: EventCalendarView) => JSX.Element", description: "Custom content inside an event." },
        { name: "toolbarEnd", type: "JSX.Element", description: "Extra controls at the end of the toolbar." },
        { name: "label", type: "string", default: '"Calendar"' },
      ],
      dataAttributes: [
        { name: "data-view", description: "On the root: the current view." },
        { name: "data-dragging", description: "On the root and the event being dragged." },
        { name: "data-today", description: "On today's day number." },
        { name: "data-outside", description: "On month cells outside the current month." },
      ],
    },
  ],
} satisfies ComponentDoc;
