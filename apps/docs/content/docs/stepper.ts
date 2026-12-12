import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: [
    "Small counts changed one step at a time: guests, seats, quantity.",
  ],
  whenNotToUse: [
    "Free numeric entry with units in a form row: use NumberInput.",
    "Ranges where position matters: use Slider.",
  ],
  accessibility: [
    "The value is a `spinbutton`: arrows step, Page Up/Down step by ten, Home/End jump to min/max.",
    "The − and + buttons are named and switch off at the limits.",
  ],
  usage: {
    imports: "import { Stepper } from \"@/components/ui/stepper\"",
    code: "<Stepper defaultValue={2} min={1} max={10} aria-label=\"Guests\" />",
  },
  examples: [
    {
      id: "format",
      title: "Formatting",
      description: "Currency and percent formats.",
    },
  ],
  notes: [
    {
      title: "Motion",
      body: "Changed digits roll in from below when the value grows and from above when it shrinks; with reduced motion they fade.",
    },
  ],
  api: [
    {
      name: "Stepper",
      extends: "NumberField.Root",
      extendsHref: "https://kobalte.dev/docs/core/components/number-field",
      props: [
        {
          name: "value / defaultValue",
          type: "number",
        },
        {
          name: "onChange",
          type: "(value: number) => void",
        },
        {
          name: "min / max / step",
          type: "number",
        },
        {
          name: "format",
          type: "Intl.NumberFormatOptions",
        },
        {
          name: "unit",
          type: "JSX.Element",
          description: "Text after the number. Visual only.",
        },
        {
          name: "size",
          type: "\"sm\" | \"default\"",
          default: "\"default\"",
        },
        {
          name: "labels",
          type: "{ decrement?: string; increment?: string }",
        },
      ],
    },
  ],
} satisfies ComponentDoc;
