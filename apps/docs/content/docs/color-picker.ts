import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: [
    "Any colour: brand colours, label colours, chart series, drawing tools.",
    "With `presets` when most people will pick from a palette but some need an exact value.",
  ],
  whenNotToUse: [
    "Only a handful of fixed colours: use SwatchPicker.",
    "Switching the app's accent: use AccentPicker, which writes the theme tokens.",
  ],
  accessibility: [
    "The chip's name says what the colour is for and its value, e.g. \"Brand colour: #0E7490\".",
    "The area is two sliders (saturation and brightness): arrows move by 1%, Page Up/Down by 10%.",
    "Hue and opacity are sliders with arrow, Home and End keys. The hex field commits on Enter or blur; Escape undoes the edit.",
    "Presets are toggle buttons named by their label and marked `aria-pressed` when they match.",
  ],
  usage: {
    imports: `import { ColorPicker } from "@/components/ui/color-picker"`,
    code: `<ColorPicker label="Brand colour" value={colour()} onChange={setColour} />`,
  },
  examples: [
    { id: "alpha", title: "Opacity", description: "`alpha` adds the opacity slider and 8-digit hex values." },
    { id: "swatch-only", title: "Swatch only" },
    { id: "inline-presets", title: "Inline presets", description: "`inlinePresets` puts the swatches in a row beside the chip; the panel keeps the area, sliders and hex." },
    { id: "inline", title: "Inline panel", description: "`ColorPickerPanel` without the chip and popover." },
  ],
  api: [
    {
      name: "ColorPicker",
      props: [
        { name: "value / defaultValue", type: "string", description: "Lowercase hex. Also accepts #rgb and rgb() from outside." },
        { name: "onChange", type: "(hex: string) => void", description: "Every change, while dragging too." },
        { name: "onChangeEnd", type: "(hex: string) => void", description: "Once a drag or an edit ends." },
        { name: "alpha", type: "boolean", default: "false", description: "Opacity slider; without it opacity is dropped." },
        { name: "presets", type: "(string | { value; label })[]", description: "Swatches under the sliders." },
        { name: "inlinePresets", type: "boolean", default: "false", description: "Shows the presets in a row beside the chip instead of in the panel." },
        { name: "label", type: "string", default: `"Colour"`, description: "What the colour is for; names the chip and panel." },
        { name: "showValue", type: "boolean", default: "true", description: "The hex next to the swatch." },
        { name: "size", type: `"sm" | "default"`, description: "28 or 32px chip." },
        { name: "name", type: "string", description: "Submits the hex through a hidden input." },
        { name: "labels", type: "object", description: "Names of the area, sliders, hex field and presets group." },
      ],
    },
    { name: "ColorPickerPanel", description: "The same panel inline. Takes the value, alpha, presets and labels props.", props: [] },
  ],
} satisfies ComponentDoc;
