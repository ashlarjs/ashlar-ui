import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: ["Inspect delivery windows and progress by owner."],
  usage: {
    imports: 'import { AgentRoadmap } from "@/components/ui/agent-roadmap"',
    code: "<AgentRoadmap title={title} spans={spans} format={format} />",
  },
  examples: [],
  api: [
    {
      name: "AgentRoadmap",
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
        {
          name: "plan",
          type: "number",
        },
        {
          name: "progress",
          type: "number",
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
