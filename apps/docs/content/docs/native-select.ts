import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: [
    "Long forms and settings pages, especially on phones, where the platform picker is fastest.",
    "Lists the browser should handle natively: autofill, form reset, no JavaScript needed.",
  ],
  whenNotToUse: [
    "Options with icons, descriptions or custom rows: use Select.",
    "Searching a long list: use Combobox.",
  ],
  accessibility: [
    "It is a real `<select>`, so every keyboard, screen reader and autofill behaviour is the platform's own.",
    "Inside a Field the label, description and error are wired to it.",
  ],
  usage: {
    imports: "import { NativeSelect, NativeSelectOption } from \"@/components/ui/native-select\"",
    code: `<NativeSelect aria-label="Sort">
  <NativeSelectOption value="new">Newest first</NativeSelectOption>
  <NativeSelectOption value="old">Oldest first</NativeSelectOption>
</NativeSelect>`,
  },
  examples: [
    {
      id: "sizes",
      title: "Sizes",
    },
  ],
  api: [
    {
      name: "NativeSelect",
      extends: "select",
      props: [
        {
          name: "size",
          type: "\"xs\" | \"sm\" | \"default\" | \"lg\"",
          default: "\"default\"",
          description: "Same heights as Input.",
        },
        {
          name: "htmlSize",
          type: "number",
          description: "The native `size` attribute (visible rows).",
        },
      ],
    },
    {
      name: "NativeSelectOption",
      extends: "option",
      props: [],
    },
    {
      name: "NativeSelectOptGroup",
      extends: "optgroup",
      props: [],
    },
  ],
} satisfies ComponentDoc;
