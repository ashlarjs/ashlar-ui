import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: [
    "Choosing one colour from a small fixed palette: tag, label, highlight or text colour.",
  ],
  whenNotToUse: [
    "Any colour: use ColorPicker.",
    "The app's accent: use AccentPicker.",
  ],
  accessibility: [
    "A radio group: arrow keys move and select, Tab leaves.",
    "Each swatch is named by its `label`, shown as a tooltip too.",
  ],
  usage: {
    imports: "import { SwatchPicker } from \"@/components/ui/swatch-picker\"",
    code: "<SwatchPicker swatches={[{ value: \"1\", label: \"Chart 1\", color: \"var(--chart-1)\" }]} aria-label=\"Colour\" />",
  },
  examples: [],
  api: [
    {
      name: "SwatchPicker",
      props: [
        {
          name: "swatches",
          type: "{ value: string; label: string; color?: string }[]",
          description: "A swatch without `color` is “none”, drawn with a slash.",
        },
        {
          name: "value / defaultValue",
          type: "string",
        },
        {
          name: "onChange",
          type: "(value: string) => void",
        },
        {
          name: "variant",
          type: "\"dot\" | \"letter\"",
          default: "\"dot\"",
        },
        {
          name: "label",
          type: "JSX.Element",
          description: "A visible label above the swatches.",
        },
      ],
    },
  ],
} satisfies ComponentDoc;
