import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: ["How much of a quota or plan limit is used."],
  whenNotToUse: [
    "Progress of a task: use `Progress`.",
    "A single metric with a trend: use `StatCard`.",
  ],
  accessibility: [
    "A `meter` with its label, value and limit; past `warnAt` and `dangerAt` the state is spoken, not only coloured.",
  ],
  rtl: true,
  usage: {
    imports: `import { UsageMeter } from "@/components/ui/usage-meter"`,
    code: `<UsageMeter label="Storage" value={12.4} max={50} unit="GB" />`,
  },
  examples: [
    { id: "thresholds", title: "Thresholds", description: "`warnAt` and `dangerAt` turn the bar amber and red as usage climbs." },
    { id: "readouts", title: "Readouts and formatting", description: "Pick the value, a percentage or nothing; `formatOptions` formats it." },
    { id: "plan", title: "Plan card", description: "Meters inside a billing card, the place they usually live." },
  ],
  api: [
    {
      name: "UsageMeter",
      extends: "div",
      props: [
        { name: "segments", type: "readonly {label: string, value: number}[]", description: "Weights within the used portion, shown with a category key." },
        { name: "history", type: "{label: string, values: readonly number[]}", description: "Samples in chronological order for the sparkline." },
        { name: "action", type: "(level: 'ok' | 'warn' | 'danger') => JSX.Element", description: "Render an action for the current threshold." },
        {
          name: "label",
          type: "JSX.Element",
          required: true,
        },
        {
          name: "value",
          type: "number",
          required: true,
        },
        {
          name: "min",
          type: "number",
        },
        {
          name: "max",
          type: "number",
        },
        {
          name: "description",
          type: "JSX.Element",
          description: 'Line under the bar, e.g. "Resets on Nov 1".',
        },
        {
          name: "unit",
          type: "string",
          description: 'Appended to the numbers ("GB", "seats").',
        },
        {
          name: "warnAt",
          type: "number",
          default: "0.75",
          description: "Share (0–1) where the bar turns warning.",
        },
        {
          name: "dangerAt",
          type: "number",
          default: "0.9",
          description: "Share (0–1) where the bar turns destructive.",
        },
        {
          name: "locale",
          type: "string",
          default: '"en-US"',
          description: "BCP 47 locale for the numbers.",
        },
        {
          name: "formatOptions",
          type: "Intl.NumberFormatOptions",
          description: "Number format for the readout.",
        },
        {
          name: "readout",
          type: '"value" | "percent" | "none"',
          description:
            'Show "used / max" (default), the percentage, or nothing.',
        },
      ],
    },
  ],
} satisfies ComponentDoc;
