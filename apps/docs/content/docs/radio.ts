import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: [
    "One required choice among two to six options that should all stay visible.",
    "Choices that need a line of explanation each (`description`).",
  ],
  whenNotToUse: [
    "Long lists: use Select or Combobox.",
    "Several choices at once: use Checkbox.",
    "Switching views in place: use SegmentedControl or ToggleGroup.",
  ],
  accessibility: [
    "The group is a `radiogroup`; each radio is a native `input type=radio`, so forms and autofill work.",
    "Tab focuses the selected radio; arrow keys move and select, wrapping at the ends.",
    "Name the group with `aria-label`, or put it in a Field so the field label names it.",
  ],
  usage: {
    imports: `import { Radio, RadioGroup } from "@/components/ui/radio"`,
    code: `<RadioGroup defaultValue="team" aria-label="Plan">
  <Radio value="solo" label="Solo" />
  <Radio value="team" label="Team" />
</RadioGroup>`,
  },
  composition: `RadioGroup
└── Radio`,
  examples: [
    { id: "horizontal", title: "Horizontal" },
    { id: "sizes", title: "Sizes" },
    { id: "in-field", title: "In a Field", description: "Validation with a field label and error." },
  ],
  notes: [{ title: "Motion", body: "The dot springs in when a radio is selected; with reduced motion it appears at once." }],
  api: [
    {
      name: "RadioGroup",
      extends: "RadioGroup.Root",
      extendsHref: "https://kobalte.dev/docs/core/components/radio-group",
      props: [
        { name: "value / defaultValue", type: "string" },
        { name: "onChange", type: "(value: string) => void" },
        { name: "orientation", type: `"horizontal" | "vertical"`, default: `"vertical"` },
        { name: "size", type: `"sm" | "default" | "lg"`, description: "Sizes every radio. Inside a sized Field it follows the field." },
        { name: "name", type: "string", description: "Form field name." },
        { name: "disabled / required / invalid", type: "boolean" },
      ],
    },
    {
      name: "Radio",
      extends: "RadioGroup.Item",
      props: [
        { name: "value", type: "string", required: true },
        { name: "label", type: "JSX.Element", description: "Shown next to the circle; clicking it selects." },
        { name: "description", type: "JSX.Element", description: "A quiet second line under the label." },
        { name: "disabled", type: "boolean" },
      ],
      dataAttributes: [{ name: "data-checked", description: "On the circle while selected." }],
    },
  ],
} satisfies ComponentDoc;
