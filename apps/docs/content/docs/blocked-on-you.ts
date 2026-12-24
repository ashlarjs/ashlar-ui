import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: ["Locate waits for approval and compare time blocked across owners."],
  usage: {
    imports: 'import { BlockedOnYou } from "@/components/ui/blocked-on-you"',
    code: "<BlockedOnYou title={title} spans={spans} format={format} waitLabel={waitLabel} />",
  },
  examples: [],
  api: [
    {
      name: "BlockedOnYou",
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
          name: "lane",
          type: "string",
          required: true,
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
