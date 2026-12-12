import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: [
    "Several short free-form values in one field: emails to invite, keywords, domains.",
    "Lists people paste from elsewhere: commas, new lines (and spaces with `splitOnSpace`) split at once.",
  ],
  whenNotToUse: [
    "Picking from a known list: use MultiSelect, which suggests as you type.",
    "A single value: use Input.",
  ],
  accessibility: [
    "A real text input joined to its Field label; chips sit before it, each with a labelled remove button.",
    "Added and removed values are announced in a polite live region; a validation message sets `aria-invalid`.",
    "← from the start of the field walks the chips, so Tab still moves straight on to the next control.",
    "Backspace on an empty field marks the last chip, a second press removes it; Escape empties the text.",
  ],
  keyboard: [
    { keys: "Enter", action: "Adds what you typed as a tag." },
    { keys: ",", action: "Adds a tag; pasting a comma list adds each." },
    { keys: "Tab", action: "Adds what you typed, then moves on." },
    { keys: "Backspace", action: "In an empty input, marks the last tag; pressed again, removes it." },
    { keys: "← →", action: "Moves between tags; Backspace or Delete removes the focused one." },
  ],
  usage: {
    imports: `import { TagInput } from "@/components/ui/tag-input"`,
    code: `<TagInput aria-label="Keywords" value={tags()} onChange={setTags} />`,
  },
  examples: [
    { id: "keywords", title: "Keywords" },
    { id: "controlled", title: "Controlled", description: "Hold the tags with `value` and `onChange`, here with suggestions to add in one click." },
    { id: "limit", title: "A limit", description: "`max` stops adding past a count and says so." },
  ],
  api: [
    {
      name: "TagInput",
      props: [
        { name: "value / defaultValue", type: "string[]", description: "The chips, controlled or initial." },
        { name: "onChange", type: "(tags: string[]) => void", description: "Called when a chip is added or removed." },
        { name: "validate", type: "(tag) => true | string", description: "A message keeps the text in the field and shows under it." },
        { name: "normalize", type: "(tag) => string", default: "trim", description: "Cleans a value first." },
        { name: "splitOnSpace", type: "boolean", default: "false", description: "Also split on spaces." },
        { name: "max", type: "number", description: "At most this many chips; shows a count." },
        { name: "avatar", type: "boolean", default: "false", description: "A first-letter circle on each chip." },
        { name: "name", type: "string", description: "One hidden input per chip." },
        { name: "labels", type: "object", description: "Remove button names and the announcements." },
      ],
    },
  ],
} satisfies ComponentDoc;
