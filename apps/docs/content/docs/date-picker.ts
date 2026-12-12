import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: [
    "Picking one day where seeing the month helps: due dates, appointments, delivery days.",
    "When some days are off limits (past days, weekends) and should be visibly ruled out.",
  ],
  whenNotToUse: [
    "A start and an end: use DateRangePicker.",
    "Birthdays and other dates far from today: three Selects or a typed Input are faster than paging months.",
    "A calendar that is always on screen: use Calendar.",
  ],
  accessibility: [
    "The trigger is a button with `aria-haspopup=dialog`; its name includes the chosen day when you pass `aria-label`.",
    "The calendar is a `grid`: arrows move by day and week, Page Up/Down by month, Home/End to the week's ends, Enter picks.",
    "Disabled days stay in the grid with `aria-disabled` so the layout doesn't shift.",
    "Escape closes and returns focus to the trigger. Inside a Field the label names the trigger.",
  ],
  usage: {
    imports: `import { DatePicker } from "@/components/ui/date-picker"`,
    code: `<DatePicker aria-label="Due date" min={new Date()} onChange={setDue} />`,
  },
  examples: [
    { id: "weekdays", title: "Weekdays only", description: "`isDateDisabled` rules out single days." },
    { id: "sizes", title: "Sizes" },
    { id: "locale", title: "Locale", description: "Month names, weekday order and the trigger text follow `locale`." },
  ],
  api: [
    {
      name: "DatePicker",
      props: [
        { name: "value / defaultValue", type: "Date | null", description: "The chosen day, controlled or initial." },
        { name: "onChange", type: "(date: Date | null) => void", description: "Called with the picked day at local midnight." },
        { name: "min / max", type: "Date", description: "Days outside can't be picked; the month arrows stop there." },
        { name: "isDateDisabled", type: "(date: Date) => boolean", description: "Rules out single days." },
        { name: "locale", type: "string", description: "BCP 47 locale. The browser's by default." },
        { name: "weekStartsOn", type: "0–6", description: "0 = Sunday. The locale's by default." },
        { name: "formatOptions", type: "Intl.DateTimeFormatOptions", default: `{ dateStyle: "medium" }`, description: "How the day reads on the trigger." },
        { name: "placeholder", type: "string", default: `"Pick a date"`, description: "Shown while nothing is chosen." },
        { name: "keepOpen", type: "boolean", default: "false", description: "Keep the calendar open after a pick." },
        { name: "name", type: "string", description: "Submits the day as YYYY-MM-DD through a hidden input." },
        { name: "size", type: `"xs" | "sm" | "default" | "lg"`, description: "Trigger height, like Select." },
        { name: "invalid / disabled", type: "boolean", description: "Also read from a surrounding Field." },
      ],
    },
  ],
} satisfies ComponentDoc;
