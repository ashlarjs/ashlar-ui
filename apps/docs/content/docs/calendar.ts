import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: [
    "Picking a day or a range when the month around it matters (availability, weekdays).",
    "An always-visible calendar in a panel or popover; DatePicker and DateRangePicker wrap it in a field.",
  ],
  whenNotToUse: [
    "A date inside a form row: use DatePicker.",
    "Dates far in the past such as a birthday: a text input with a format hint is faster.",
  ],
  accessibility: [
    "Built on Kobalte's Calendar. Each month is a `grid` labelled by its month; days are named with the full date, and today and the selection are part of the name.",
    "Arrows move by day and week, Home/End to the week's edges, Page Up/Down by the months on screen (Shift: by year). Only one day is in the tab order.",
    "Today's cell has `aria-current=date`; selected cells are `aria-selected`; ruled-out days are `aria-disabled` and stay in place.",
    "Paging and picking are announced through a polite live region.",
  ],
  keyboard: [
    { keys: "← →", action: "Moves one day; mirrored in right-to-left." },
    { keys: "↑ ↓", action: "Moves one week." },
    { keys: "Page Up", action: "Moves to the previous month." },
    { keys: "Page Down", action: "Moves to the next month." },
    { keys: "Shift + Page Up", action: "Moves back a year." },
    { keys: "Home", action: "Moves to the start of the week." },
    { keys: "End", action: "Moves to the end of the week." },
    { keys: "Enter", action: "Selects the focused day." },
  ],
  usage: {
    imports: `import { Calendar } from "@/components/ui/calendar"`,
    code: `<Calendar value={date()} onChange={setDate} />`,
  },
  examples: [
    { id: "range", title: "Range", description: "Two months, with a preview while choosing the end." },
    { id: "disabled-days", title: "Disabled Days" },
    { id: "two-months", title: "Two months", description: "`numberOfMonths={2}` for picking ranges that cross a month." },
    { id: "limits", title: "Limits", description: "`min` and `max` bound the selectable days; the arrows stop at the edges." },
    { id: "locale", title: "Locale and week start", description: "`locale` sets the month and weekday names; `weekStartsOn` the first column." },
  ],
  api: [
    {
      name: "Calendar",
      extends: "div",
      props: [
        { name: "mode", type: `"single" | "range"`, default: `"single"` },
        { name: "value / defaultValue", type: "Date | null | { from?: Date; to?: Date }" },
        { name: "onChange", type: "(value) => void", description: "In range mode, called once both ends are picked." },
        { name: "month / defaultMonth / onMonthChange", type: "Date", description: "The first month shown." },
        { name: "numberOfMonths", type: "number", default: "1" },
        { name: "min / max", type: "Date" },
        { name: "isDateDisabled", type: "(date: Date) => boolean", description: "Rules out single days, e.g. weekends." },
        { name: "weekStartsOn", type: "0 – 6", description: "Defaults to the locale's first day." },
        { name: "locale", type: "string" },
        { name: "showOutsideDays", type: "boolean", default: "true" },
        { name: "labels", type: "{ previousMonth?: string; nextMonth?: string }" },
      ],
      dataAttributes: [{ name: "data-mode", description: "`single` or `range`." }],
    },
  ],
} satisfies ComponentDoc;
