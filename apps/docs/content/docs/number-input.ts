import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: [
    "Counts and limits people tune in steps: tokens, retries, seats, a budget.",
    "Settings forms where the value has bounds it must never pass.",
  ],
  whenNotToUse: [
    "Numbers nobody counts up or down (phone numbers, IDs, ZIP codes): use Input.",
    "Picking roughly from a wide range: use Slider.",
    "A compact counter with rolling digits: use Stepper.",
  ],
  accessibility: [
    "The input is a `spinbutton` with `aria-valuenow`, min, max and a formatted `aria-valuetext`.",
    "The prefix and unit are linked with `aria-describedby`, so \"32,000\" is read with \"tokens\".",
    "↑ ↓ step, Page Up/Down step by `largeStep`, Home and End jump to min and max.",
    "− and + are labelled buttons (`labels`); at a limit they switch off.",
  ],
  keyboard: [
    { keys: "↑", action: "Adds one step." },
    { keys: "↓", action: "Takes away one step." },
    { keys: "Page Up", action: "Adds a large step." },
    { keys: "Page Down", action: "Takes away a large step." },
    { keys: "Home", action: "Jumps to the minimum." },
    { keys: "End", action: "Jumps to the maximum." },
  ],
  usage: {
    imports: `import { NumberInput } from "@/components/ui/number-input"`,
    code: `<NumberInput aria-label="Retries" min={0} max={10} value={retries()} onChange={setRetries} />`,
  },
  examples: [
    { id: "sizes", title: "Sizes" },
    { id: "percent", title: "Percent", description: "`formatOptions` formats the value once you leave the field." },
    { id: "limits", title: "Limits and steps", description: "`min`, `max`, `step` and `largeStep` (Page Up and Down). Out-of-range typing snaps back on blur." },
    { id: "currency", title: "Currency and units", description: "`formatOptions` passes through to `Intl.NumberFormat`." },
    { id: "states", title: "States" },
  ],
  api: [
    {
      name: "NumberInput",
      props: [
        { name: "value / defaultValue", type: "number | null", description: "null is an empty field." },
        { name: "onChange", type: "(value: number | null) => void", description: "After each step and when typing ends." },
        { name: "min / max / step", type: "number", description: "Bounds and step; typing past a bound is clamped." },
        { name: "largeStep", type: "number", default: "step × 10", description: "Page Up / Page Down." },
        { name: "formatOptions", type: "Intl.NumberFormatOptions", description: "How the value shows, e.g. percent or two decimals." },
        { name: "prefix / unit", type: "JSX.Element", description: "Quiet text before and after the value." },
        { name: "size", type: `"xs" | "sm" | "default" | "lg"`, description: "Heights match Input." },
        { name: "name", type: "string", description: "Submits the plain number." },
        { name: "labels", type: "{ decrement?; increment? }", description: "Button names." },
      ],
    },
  ],
} satisfies ComponentDoc;
