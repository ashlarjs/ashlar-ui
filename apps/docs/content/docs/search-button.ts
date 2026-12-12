import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: [
    "The entry point to a command palette or site search in a header or sidebar.",
  ],
  whenNotToUse: [
    "Filtering a list in place: use an Input with a search icon.",
    "A full search form with results on the page.",
  ],
  accessibility: [
    "A real `button` named by `label` (default \"Search\" from the locale); the key cap is hidden from assistive technology.",
    "Below `sm` it shrinks to an icon button and keeps its name and a `title`.",
    "You own the shortcut: listen for it and open the same dialog.",
  ],
  usage: {
    imports: `import { SearchButton } from "@/components/ui/search-button"`,
    code: `<SearchButton label="Search documentation" onClick={openSearch} />`,
  },
  examples: [
    {
      id: "disabled",
      title: "Disabled",
    },
    {
      id: "no-shortcut",
      title: "No shortcut",
      description: "Pass `shortcut={null}` to drop the key cap.",
    },
  ],
  notes: [
    {
      title: "Keyboard",
      body: "The application opens search on click and registers its shortcut. The hint does not register a listener.",
    },
  ],
  api: [
    {
      name: "SearchButton",
      extends: "button",
      props: [
        {
          name: "label",
          type: "string",
          description: "Visible text and accessible name; defaults to the locale’s search label.",
        },
        {
          name: "shortcut",
          type: "JSX.Element",
          default: "⌘K",
          description: "Shortcut hint; null hides it. Text and hint appear from 640px.",
        },
      ],
    },
  ],
} satisfies ComponentDoc;
