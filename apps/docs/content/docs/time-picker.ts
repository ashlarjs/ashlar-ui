import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: [
    "A time of day in a form: when a job runs, when a digest is sent, quiet hours.",
    "Next to a DatePicker for a date and a time.",
  ],
  whenNotToUse: [
    "A day or a period of days: use DatePicker or DateRangePicker.",
    "A duration (\"45 minutes\"): use NumberInput with a unit.",
    "Three or four fixed slots: use Select or SegmentedControl.",
  ],
  accessibility: [
    "The editable combobox pattern: the input has `role=combobox` and controls a listbox; focus stays in the input.",
    "↓ and ↑ open the list and move through it; Enter picks; typing \"930\" or \"9:30 pm\" jumps to that hour.",
    "Typed text that isn't a time, or lies outside min / max, is put back when the field is left.",
    "Inside a Field the label names the input and the description describes it.",
  ],
  usage: {
    imports: `import { TimePicker } from "@/components/ui/time-picker"`,
    code: `<TimePicker aria-label="Start" value={time()} onChange={setTime} step={30} />`,
  },
  examples: [
    { id: "business-hours", title: "Business hours", description: "`min`, `max` and a 24-hour clock." },
    { id: "hour-cycle", title: "12 and 24 hour", description: "`hourCycle` overrides the locale's default." },
    { id: "limits", title: "Limits and steps", description: "`min`, `max` and `step` (in minutes) shape the list and what typing accepts." },
  ],
  api: [
    {
      name: "TimePicker",
      props: [
        { name: "value / defaultValue", type: "string | null", description: `"HH:mm", 24 h.` },
        { name: "onChange", type: "(value: string | null) => void", description: "Called when a time is picked or typed." },
        { name: "step", type: "number", default: "15", description: "Minutes between listed times. Past 100 times (a step under 15) only the rows in view render." },
        { name: "min / max", type: "string", description: `Earliest and latest time, "HH:mm".` },
        { name: "hourCycle", type: "12 | 24", description: "Display clock. The locale's by default." },
        { name: "locale", type: "string", description: "How times are written; its AM/PM words can be typed." },
        { name: "size", type: `"xs" | "sm" | "default" | "lg"`, description: "Field height." },
        { name: "name", type: "string", description: `Submits "HH:mm".` },
      ],
    },
  ],
} satisfies ComponentDoc;
