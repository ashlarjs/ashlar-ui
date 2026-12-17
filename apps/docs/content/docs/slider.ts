import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: [
    "Setting a value where the rough position matters more than the exact number: volume, opacity, zoom.",
    "A price or date window with two thumbs (pass an array).",
    "A few stepped levels shown as dots (`ticks`).",
  ],
  whenNotToUse: [
    "Exact numbers people type: use NumberInput.",
    "A compact range inside a filter row: use RangeSliderInline.",
  ],
  accessibility: [
    "Each thumb is a `slider` backed by a hidden range input; arrows step, Page Up/Down take larger steps, Home/End jump to the ends.",
    "Name it with `aria-label` or `aria-labelledby`; give range thumbs their own names with `getThumbLabel`.",
    "`formatValue` also sets `aria-valuetext`, so units are read out.",
  ],
  usage: {
    imports: `import { Slider } from "@/components/ui/slider"`,
    code: `<Slider defaultValue={60} showValue aria-label="Volume" />`,
  },
  examples: [
    { id: "range", title: "Range" },
    { id: "ticks", title: "Ticks", description: "Stepped values with dots and a value bubble." },
    { id: "line", title: "Line", description: "A thin track under a raised thumb, with a round knob or a `bar` grip." },
    { id: "vertical", title: "Vertical" },
    { id: "sizes", title: "Sizes" },
  ],
  api: [
    {
      name: "Slider",
      extends: "Slider.Root",
      extendsHref: "https://kobalte.dev/docs/core/components/slider",
      props: [
        { name: "value / defaultValue", type: "number | number[]", description: "A number for one thumb, an array for a range. `onChange` returns the same shape." },
        { name: "onChange", type: "(value) => void" },
        { name: "onChangeEnd", type: "(value) => void", description: "Called once a drag or key press ends." },
        { name: "min / max / step", type: "number", default: "0 / 100 / 1" },
        { name: "minStepsBetweenThumbs", type: "number" },
        { name: "ticks", type: "boolean | number", description: "Use `true` for step positions or a count for evenly spaced marks. Thin tracks omit the end dots." },
        { name: "showValue", type: `boolean | "drag" | "always"`, description: "Use true for hover, focus and drag, or `drag` when a separate readout already shows the value." },
        { name: "formatValue", type: "(value: number) => string" },
        { name: "getThumbLabel", type: "(index: number) => string" },
        { name: "thumbShape", type: `"round" | "bar"`, default: `"round"`, description: "On a `line` slider, a narrow grip shows the exact position over a tick." },
        { name: "variant", type: `"contained" | "line"`, default: `"contained"`, description: "`line` is a thin track under a raised thumb." },
        { name: "size", type: `"sm" | "default" | "lg"`, default: `"default"` },
        { name: "orientation", type: `"horizontal" | "vertical"`, default: `"horizontal"` },
      ],
    },
  ],
} satisfies ComponentDoc;
