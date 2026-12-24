import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: ["Track insertions and deletions per revision and inspect affected files."],
  usage: {
    imports: 'import { DiffTimeline } from "@/components/ui/diff-timeline"',
    code: "<DiffTimeline title={title} data={data} format={format} />",
  },
  examples: [],
  api: [
    {
      name: "DiffTimeline",
      props: [
        {
          name: "title",
          type: "string",
          required: true,
        },
        {
          name: "data",
          type: "readonly Point[]",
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
      name: "Point",
      props: [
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
          name: "removed",
          type: "number",
          required: true,
        },
        {
          name: "files",
          type: "readonly string[]",
          required: true,
        },
      ],
    },
  ],
} satisfies ComponentDoc;
