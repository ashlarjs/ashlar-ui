import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: [
    "An appearance setting that switches the whole theme: surfaces, text, lines and the accent, in light and dark.",
  ],
  whenNotToUse: [
    "Changing only the accent: use AccentPicker.",
    "Picking a colour for content: use SwatchPicker or ColorPicker.",
  ],
  accessibility: [
    "A radio group of silk swatches named by palette; arrow keys move and select.",
    "Every palette keeps the theme's contrast floors: text at least 4.5:1, tertiary text and the focus ring at least 3:1, on the page, cards and the shell.",
  ],
  usage: {
    imports: "import { PalettePicker } from \"@/components/ui/palette-picker\"",
    code: "<PalettePicker swatch=\"tile\" />",
  },
  examples: [
    {
      id: "dots",
      title: "Dots With Names",
      description: "Offer a few palettes as round swatches with their names.",
    },
  ],
  notes: [
    {
      title: "The palettes",
      body: "Ten palettes ship in the tokens (`theme-palettes.css`, imported by `globals.css`), each grown from four stops, plus `original`, the default theme. Set `data-palette` on `<html>`, or on any element for one section. A palette brings its own accent; a `data-accent` beside it still wins. `bg-silk` paints an element with its palette's stops, and `@ashlar-ui/tokens/palettes.json` lists names, lines and stops.",
    },
    {
      title: "Persistence",
      body: "The pick is stored in `localStorage[\"palette\"]`. Inline `paletteScript()` in your layout's `<head>` so a reload never flashes the default theme; pass your app's own palette as its fallback.",
    },
  ],
  api: [
    {
      name: "PalettePicker",
      props: [
        {
          name: "palettes",
          type: "Palette[]",
          default: "all eleven",
          description: "Palettes to offer, in order.",
        },
        {
          name: "swatch",
          type: "\"dot\" | \"tile\"",
          default: "\"dot\"",
          description: "Round swatches in a row, or a six-column grid of tiles with the original two wide.",
        },
        {
          name: "showLabels",
          type: "boolean",
          description: "Names under the dots.",
        },
        {
          name: "labels",
          type: "Partial<Record<Palette, string>>",
          description: "Translated names.",
        },
        {
          name: "onPreview",
          type: "(palette?: Palette) => void",
          description: "The palette under the pointer or focus, for a preview; undefined when it leaves.",
        },
        {
          name: "onChange",
          type: "(palette: Palette) => void",
          description: "Apply the pick yourself, e.g. inside a view transition. Default: applied at once.",
        },
      ],
    },
    {
      name: "usePalette",
      description: "`[palette, setPalette]`: reads `data-palette` on `<html>`, writes it and localStorage[\"palette\"].",
      props: [],
    },
  ],
} satisfies ComponentDoc;
