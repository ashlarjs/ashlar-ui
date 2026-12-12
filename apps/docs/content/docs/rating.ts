import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: [
    "Thumbs up or down under an AI answer: `variant=\"thumbs\"`.",
    "Rating a run, a template or a reply from 1 to 5 stars (or any max).",
    "Showing an average next to a name or in a list: `readOnly`, with halves.",
  ],
  whenNotToUse: [
    "A scale with named steps (Low, Medium, High): use ToggleGroup or SegmentedControl.",
    "Turning something on or off: use Switch or Checkbox.",
  ],
  accessibility: [
    "Stars are a radio group with one tab stop; each star is named \"3 out of 5\" (`getValueLabel`).",
    "Arrows move and choose at once, Home and End jump to the ends, Delete or Backspace clears.",
    "Read-only it is one `role=img` named \"4.5 out of 5\", so a list of averages is not a list of buttons.",
    "Thumbs are two toggle buttons named \"Good response\" and \"Bad response\" (`labels`).",
  ],
  usage: {
    imports: `import { Rating } from "@/components/ui/rating"`,
    code: `<Rating aria-label="Rate this run" value={stars()} onChange={setStars} />`,
  },
  examples: [
    { id: "thumbs", title: "Thumbs" },
    { id: "read-only", title: "Read-only averages" },
    { id: "sizes", title: "Sizes" },
  ],
  api: [
    {
      name: "Rating",
      props: [
        { name: "variant", type: `"stars" | "thumbs"`, default: `"stars"`, description: "Stars from 1 to max, or thumbs up and down." },
        { name: "value / defaultValue", type: `number | "up" | "down" | null`, description: "Stars: 1 to max (a fraction when read-only). Thumbs: up, down or null." },
        { name: "onChange", type: "(value) => void", description: "Called with the new value, or null when cleared." },
        { name: "max", type: "number", default: "5", description: "Stars only: how many (1 to 50)." },
        { name: "allowClear", type: "boolean", default: "true", description: "Choosing the chosen one again, or Delete, clears it." },
        { name: "readOnly", type: "boolean", default: "false", description: "Stars only: shows the value as one image, to the nearest half." },
        { name: "getValueLabel", type: "(value, max) => string", description: "How a star is read out. Translate it here." },
        { name: "labels", type: "{ up?; down? }", description: "Thumbs only: button names and tooltips." },
        { name: "size", type: `"sm" | "default" | "lg"`, description: "Stars 16, 20 or 26px; thumbs 28, 32 or 36px." },
        { name: "name", type: "string", description: "Submits the value through a hidden input." },
      ],
    },
  ],
} satisfies ComponentDoc;
