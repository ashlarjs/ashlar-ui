import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: ['A label for work in progress, such as "Thinking…".'],
  whenNotToUse: [
    "Content placeholders: use `Skeleton`.",
    "Text that should be read as changing: use `TextCascade`.",
  ],
  accessibility: [
    "The text stays plain text; the sweep is a background and stops under reduced motion.",
  ],
  usage: {
    imports: `import { TextShimmer } from "@/components/ui/text-shimmer"`,
    code: `<TextShimmer>Generating summary…</TextShimmer>`,
  },
  examples: [],
  api: [
    {
      name: "TextShimmer",
      extends: "element",
      props: [
        {
          name: "as",
          type: '"span" | "p" | "div" | "h1" | "h2" | "h3" | "h4"',
        },
        {
          name: "duration",
          type: "number",
          default: "2.2",
          description: "Seconds for one sweep.",
        },
        {
          name: "spread",
          type: "number",
          description:
            "Width of the bright band; 14 spans about half the text.",
        },
      ],
    },
  ],
} satisfies ComponentDoc;
