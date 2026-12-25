import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: ["Inspect median and tail response times by period against a service target."],
  usage: {
    imports: 'import { LatencyRange } from "@/components/ui/latency-range"',
    code: "<LatencyRange title={title} data={data} format={format} target={target} />",
  },
  examples: [],
  api: [
    {
      name: "LatencyRange",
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
        {
          name: "target",
          type: "number",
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
          name: "median",
          type: "number",
          required: true,
        },
      ],
    },
  ],
} satisfies ComponentDoc;
