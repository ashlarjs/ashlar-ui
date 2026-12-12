import { EventCalendar } from "@ashlar-ui/ui/components/event-calendar";

const at = (day: number, h: number, m = 0) => {
  const d = new Date();
  return new Date(d.getFullYear(), d.getMonth(), d.getDate() + day, h, m);
};

export default function EventCalendarReadOnly() {
  return (
    <EventCalendar
      label="Room 4B bookings"
      readOnly
      defaultView="day"
      views={["day", "agenda"]}
      startHour={8}
      endHour={19}
      hourHeight={40}
      defaultEvents={[
        { id: "1", title: "Design review", start: at(0, 9), end: at(0, 10, 30), color: 3 },
        { id: "2", title: "Interview", start: at(0, 10), end: at(0, 11), color: 4 },
        { id: "3", title: "Workshop", start: at(0, 13), end: at(0, 16), color: 1, location: "Bring laptops" },
      ]}
      class="h-[30rem] w-[28rem] max-w-full"
    />
  );
}
