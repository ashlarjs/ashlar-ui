import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: [
    "A start and an end day: stays, report periods, leave requests.",
    "When people often want a standard window; add `presets` such as Last 7 days.",
  ],
  whenNotToUse: [
    "One day: use DatePicker.",
    "Ranges of times within a day: use two TimePickers.",
  ],
  accessibility: [
    "The trigger is a button that opens a dialog with one `grid` per month; arrows move across months.",
    "The summary line is a polite live region: it says which end to pick next and then the range and its length.",
    "Presets are toggle buttons with `aria-pressed` on the one that matches the current range.",
    "Escape or Done closes and returns focus to the trigger.",
  ],
  usage: {
    imports: `import { DateRangePicker } from "@/components/ui/date-range-picker"`,
    code: `<DateRangePicker aria-label="Stay" min={new Date()} onChange={setStay} />`,
  },
  examples: [
    { id: "presets", title: "Presets", description: "Functions run at click time, so the ranges count from today." },
    { id: "single-month", title: "One month", description: "Closes once both ends are picked." },
  ],
  api: [
    {
      name: "DateRangePicker",
      props: [
        { name: "value / defaultValue", type: "{ from?: Date; to?: Date }", description: "The range, controlled or initial." },
        { name: "onChange", type: "(range: DateRange) => void", description: "Called after each click; `to` is empty until the second pick." },
        { name: "numberOfMonths", type: "number", default: "2", description: "Months side by side." },
        { name: "presets", type: "{ label; range }[]", description: "Quick ranges beside the calendar." },
        { name: "unit", type: "[string, string] | null", default: `["night", "nights"]`, description: "Length unit in the summary; `null` hides it." },
        { name: "closeOnComplete", type: "boolean", default: "false", description: "Close once both ends are picked." },
        { name: "min / max / isDateDisabled", type: "Date / fn", description: "Days that can't be picked." },
        { name: "name", type: "string", description: "Submits `<name>-from` and `<name>-to` as YYYY-MM-DD." },
        { name: "labels", type: "object", description: "Texts of Clear, Done, the summary prompts and the presets group." },
        { name: "size", type: `"xs" | "sm" | "default" | "lg"`, description: "Trigger height." },
      ],
    },
  ],
} satisfies ComponentDoc;
