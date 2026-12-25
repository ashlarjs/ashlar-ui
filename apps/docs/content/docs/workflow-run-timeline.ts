import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: [
    "Review overlapping runs and open phases and approvals.",
    "Trace handoffs between participants and total the time spent waiting for approval.",
  ],
  usage: {
    imports: 'import { WorkflowRunTimeline } from "@/components/ui/workflow-run-timeline"',
    code: "<WorkflowRunTimeline title={title} spans={spans} format={format} />",
  },
  examples: [
    {
      id: "waiting",
      title: "Time blocked",
      description: "`waitLabel` totals the spans marked `wait` and colours them.",
    },
  ],
  api: [
    {
      name: "WorkflowRunTimeline",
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
          name: "waitLabel",
          type: "string",
          description: "Totals the spans marked `wait` under this label and colours them.",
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
          name: "lane",
          type: "string",
          required: true,
        },
        {
          name: "parents",
          type: "readonly string[]",
        },
        {
          name: "wait",
          type: "boolean",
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
