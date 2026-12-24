import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: [
    "Size files by line count and inspect their assigned workers.",
    "Explore context by weight and inspect individual sources.",
  ],
  usage: {
    imports: 'import { RepoMap } from "@/components/ui/repo-map"',
    code: "<RepoMap title={title} items={items} format={format} />",
  },
  examples: [],
  api: [
    {
      name: "RepoMap",
      props: [
        {
          name: "title",
          type: "string",
          required: true,
        },
        {
          name: "items",
          type: "readonly Tile[]",
          required: true,
        },
        {
          name: "format",
          type: "(n: number) => string",
          required: true,
        },
        { name: "class", type: "string", description: "Classes for the root element." },
      ],
    },
    {
      name: "Tile",
      props: [
        {
          name: "id",
          type: "string",
          required: true,
        },
        {
          name: "label",
          type: "string",
          required: true,
        },
        {
          name: "value",
          type: "number",
          required: true,
        },
        {
          name: "detail",
          type: "string",
        },
        {
          name: "owner",
          type: "string",
        },
      ],
    },
  ],
} satisfies ComponentDoc;
