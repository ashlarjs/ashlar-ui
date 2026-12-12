import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: [
    "Filtering a list, table or board by a few groups of options: stage, owner, region.",
    "Side panels or popovers where people pick several filters and want to see them all at a glance.",
  ],
  whenNotToUse: [
    "One choice from a short list: use Select or SegmentedControl.",
    "Free-text search or numeric ranges: use Input or Slider.",
  ],
  accessibility: [
    "Group headers are buttons with `aria-expanded`; options are `role=checkbox` with `aria-checked`.",
    "One roving tab stop: ↑ ↓ move, → opens a group, ← closes it or returns to its header, Home/End jump.",
    "Each chip's remove button is labelled with the filter; changes are announced politely.",
  ],
  usage: {
    imports: `import { FilterMenu } from "@/components/ui/filter-menu"`,
    code: `<FilterMenu groups={groups} value={filters()} onChange={setFilters} />`,
  },
  examples: [{ id: "controlled", title: "Controlled" }],
  api: [
    {
      name: "FilterMenu",
      props: [
        { name: "groups", type: "{ id; label; options; chipPrefix? }[]", required: true, description: "The groups and their options." },
        { name: "value / defaultValue", type: "Record<string, string[]>", description: "Picked option ids per group." },
        { name: "onChange", type: "(value) => void", description: "Called after every change." },
        { name: "defaultOpen", type: "string[]", default: "the first group", description: "Groups that start open." },
        { name: "title", type: "string", default: `"Filters"`, description: "Heading on top." },
        { name: "hints", type: "boolean", default: "true", description: "Keyboard hints under the list." },
        { name: "labels", type: "object", description: "Clear all, chip remove names and the empty text." },
      ],
    },
  ],
} satisfies ComponentDoc;
