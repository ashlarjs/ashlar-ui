import type { ComponentDoc } from "@/lib/doc-types";

export default {
  usage: {
    imports: `import { Separator } from "@/components/ui/separator"`,
    code: `<Separator />
<Separator orientation="vertical" />`,
  },
  examples: [
    {
      id: "list",
      title: "List",
    },
    { id: "labelled", title: "With a label", description: "Put text or a control between two separators for a labelled break." },
    { id: "menu", title: "In a list", description: "Separators split a list into groups without adding headings." },
  ],
  api: [
    {
      name: "Separator",
      extends: "Separator",
      extendsHref: "https://kobalte.dev/docs/core/components/separator",
      props: [
        {
          name: "orientation",
          type: `"horizontal" | "vertical"`,
          description: "A vertical one stretches to its row's height.",
          default: `"horizontal"`,
        },
      ],
    },
  ],
} satisfies ComponentDoc;
