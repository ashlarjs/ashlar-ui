import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: [
    "Settings panels with several numeric parameters, where each slider carries its own label and value.",
    "Compact model or audio settings: temperature, volume, intensity.",
  ],
  whenNotToUse: [
    "A range with two thumbs: use Slider with an array value.",
    "Exact values people type: use NumberInput or Stepper.",
    "When the label must sit outside the control, e.g. in a Field: use Slider.",
  ],
  accessibility: [
    "One `slider` thumb named by `label`; `formatValue` gives its `aria-valuetext`.",
    "Arrows step, Page Up/Down step by ten, Home and End jump to the ends.",
    "The printed label and value are `aria-hidden`; the thumb carries both.",
  ],
  usage: {
    imports: `import { RangeSliderInline } from "@/components/ui/range-slider-inline"`,
    code: `<RangeSliderInline label="Temperature" min={0} max={2} step={0.1} defaultValue={0.7} />`,
  },
  examples: [{ id: "snap", title: "Snap to stops", description: "Controlled, settling on the nearest of ten stops." }],
  api: [
    {
      name: "RangeSliderInline",
      props: [
        { name: "label", type: "string", required: true, description: "Printed in the well and the slider's name." },
        { name: "value / defaultValue", type: "number", description: "Controlled or initial value." },
        { name: "onChange / onChangeEnd", type: "(value: number) => void", description: "While moving, and once settled." },
        { name: "min / max / step", type: "number", default: "0 / 100 / 1", description: "Range and step." },
        { name: "formatValue", type: "(value: number) => string", description: "Readout and announced value." },
        { name: "showStops", type: "boolean", default: "true", description: "Ten evenly spaced stops." },
        { name: "snapToStops", type: "boolean", default: "false", description: "Settle on the nearest stop on release." },
      ],
    },
  ],
} satisfies ComponentDoc;
