import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: [
    "An appearance setting that switches the app's accent preset.",
  ],
  whenNotToUse: [
    "Picking a colour for content: use SwatchPicker or ColorPicker.",
  ],
  accessibility: [
    "A radio group of round swatches named by preset; arrow keys move and select.",
  ],
  usage: {
    imports: "import { AccentPicker } from \"@/components/ui/accent-picker\"",
    code: "<AccentPicker />",
  },
  examples: [
    {
      id: "custom",
      title: "Your Own Control",
      description: "`useAccent()` returns the accent and a setter.",
    },
  ],
  notes: [
    {
      title: "Persistence",
      body: "The pick is stored in `localStorage[\"accent\"]`. Apply it before paint with a small inline script in your layout so a reload never flashes the neutral preset.",
    },
  ],
  api: [
    {
      name: "AccentPicker",
      props: [
        {
          name: "accents",
          type: "Accent[]",
          default: "all six",
          description: "Presets to offer, in order.",
        },
        {
          name: "showLabels",
          type: "boolean",
          description: "Names under the swatches.",
        },
        {
          name: "labels",
          type: "Partial<Record<Accent, string>>",
          description: "Translated names.",
        },
      ],
    },
    {
      name: "useAccent",
      description: "`[accent, setAccent]`: reads `data-accent` on `<html>`, writes it and localStorage[\"accent\"].",
      props: [],
    },
  ],
} satisfies ComponentDoc;
