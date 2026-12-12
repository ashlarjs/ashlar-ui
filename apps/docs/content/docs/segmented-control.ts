import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: [
    "Switching a setting between two to five short options: billing cycle, chart range, light / dark",
    "Filtering a list in place, like All / Long / Short",
    'Picking a value where meaning matters, with `tone="success"` or `"destructive"` on the selected segment',
  ],
  whenNotToUse: [
    "Switching between panels of content: use Tabs",
    "More than five options, or long labels: use a Select",
    "Turning one thing on or off: use a Switch",
  ],
  accessibility: [
    "A `radiogroup` of `radio` buttons with `aria-checked`; give the group an `ariaLabel`",
    "One tab stop: arrow keys, Home and End move the selection and skip disabled options",
    "Icon-only segments take an `ariaLabel` per option, which also shows as a tooltip",
    "Colour is never the only signal: the label carries the value, the tone only reinforces it",
  ],
  usage: {
    imports: `import { SegmentedControl } from "@/components/ui/segmented-control"`,
    code: `const [cycle, setCycle] = createSignal("monthly")

<SegmentedControl
  ariaLabel="Billing cycle"
  value={cycle()}
  onChange={setCycle}
  options={[
    { value: "monthly", label: "Monthly" },
    { value: "yearly", label: "Yearly" },
  ]}
/>`,
  },
  examples: [
    { id: "sizes", title: "Sizes" },
    {
      id: "tones",
      title: "Tones and block",
      description: "Colour the selection only when the value carries meaning.",
    },
    { id: "deselect", title: "Deselect and disabled" },
  ],
  notes: [
    {
      title: "Tabs or segmented control?",
      body: "Use Tabs when the options switch panels of content. Use a segmented control when they change a value, like a billing cycle or theme. It is a radio group, so arrow keys, Home and End move the selection.",
    },
    {
      title: "Motion",
      body: "The thumb springs between segments without bounce and snaps on resize. Under reduced motion it cross-fades instead of sliding.",
    },
  ],
  api: [
    {
      name: "SegmentedControl",
      extends: "div (role=radiogroup)",
      props: [
        {
          name: "value",
          type: "V extends string",
          required: true,
          description: "The selected value.",
        },
        {
          name: "options",
          type: "SegmentOption<V>[]",
          required: true,
          description:
            '`{ value, label, tone?, disabled? }` per segment. `tone` is `"success" | "destructive"`.',
        },
        {
          name: "onChange",
          type: "(value: V) => void",
          required: true,
          description: 'Called with the new value (`""` when deselected).',
        },
        {
          name: "ariaLabel",
          type: "string",
          required: true,
          description: "Accessible name of the group.",
        },
        {
          name: "size",
          type: `"xs" | "sm" | "default" | "lg"`,
          default: `"default"`,
          description:
            "Outer height 24 / 28 / 32 / 36px. Inherits the nearest `ControlSizeContext` unless set.",
        },
        {
          name: "block",
          type: "boolean",
          default: "false",
          description: "Stretch equal-width segments across the container.",
        },
        {
          name: "allowDeselect",
          type: "boolean",
          default: "false",
          description: "Clicking the selected segment clears it.",
        },
      ],
      dataAttributes: [
        {
          name: "data-slot",
          description:
            "`segmented-control` on the track, `segmented-control-item` on each segment.",
        },
        { name: "data-size", description: "The resolved size." },
      ],
    },
  ],
} satisfies ComponentDoc;
