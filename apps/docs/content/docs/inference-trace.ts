import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: ["Inspect prefill, first token and generation timings for one inference."],
  usage: {
    imports: 'import { InferenceTrace } from "@/components/ui/inference-trace"',
    code: "<InferenceTrace title={title} spans={spans} format={format} firstTokenLabel={firstTokenLabel} />",
  },
  examples: [],
  api: [
    {
      name: "InferenceTrace",
      props: [
        {
          name: "title",
          type: "string",
          required: true,
        },
        {
          name: "spans",
          type: "readonly Span[]",
          required: true,
        },
        {
          name: "format",
          type: "(value: number) => string",
          required: true,
        },
        {
          name: "firstToken",
          type: "number",
        },
        {
          name: "firstTokenLabel",
          type: "string",
          required: true,
        },
        { name: "class", type: "string", description: "Classes for the root element." },
      ],
    },
    {
      name: "Span",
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
          name: "start",
          type: "number",
          required: true,
        },
        {
          name: "duration",
          type: "number",
          required: true,
        },
        {
          name: "detail",
          type: "string",
        },
      ],
    },
  ],
  notes: [
    {
      title: "Time scale",
      body: "Supply every start and duration in the same unit. The formatter sets the unit shown to readers.",
    },
  ],
} satisfies ComponentDoc;
