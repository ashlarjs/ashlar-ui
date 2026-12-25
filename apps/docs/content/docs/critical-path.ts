import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: ["Inspect dependent spans and simulate the effect of changing their duration."],
  usage: {
    imports: 'import { CriticalPath } from "@/components/ui/critical-path"',
    code: "<CriticalPath title={title} spans={spans} format={format} reset={reset} />",
  },
  examples: [],
  api: [
    {
      name: "CriticalPath",
      props: [
        { name: "title", type: "string", required: true },
        { name: "spans", type: "readonly Span[]", required: true },
        { name: "format", type: "(value: number) => string", required: true },
        { name: "now", type: "number" },
        { name: "hint", type: "string" },
        { name: "reset", type: "string", required: true },
        { name: "class", type: "string", description: "Classes for the root element." },
      ],
    },
    {
      name: "Span",
      props: [
        { name: "id", type: "string", required: true },
        { name: "label", type: "string", required: true },
        { name: "start", type: "number", required: true },
        { name: "duration", type: "number", required: true },
        { name: "detail", type: "string" },
        { name: "lane", type: "string" },
        { name: "parents", type: "readonly string[]" },
        { name: "wait", type: "boolean" },
        { name: "running", type: "boolean" },
        { name: "cost", type: "number" },
        { name: "tokens", type: "number" },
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
