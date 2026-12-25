import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: ["See failed attempts before the first successful response."],
  usage: {
    imports: 'import { FallbackChain } from "@/components/ui/fallback-chain"',
    code: "<FallbackChain title={title} request={request} attempts={attempts} response={response} />",
  },
  examples: [],
  api: [
    {
      name: "FallbackChain",
      props: [
        {
          name: "title",
          type: "string",
          required: true,
        },
        {
          name: "request",
          type: "DiagramNode",
          required: true,
        },
        {
          name: "attempts",
          type: "readonly (DiagramNode & { failed: boolean })[]",
          required: true,
        },
        {
          name: "response",
          type: "DiagramNode",
          required: true,
        },
        { name: "class", type: "string", description: "Classes for the root element." },
      ],
    },
  ],
  accessibility: ["Tab to a node and press Enter or Space to inspect its connections."],
} satisfies ComponentDoc;
