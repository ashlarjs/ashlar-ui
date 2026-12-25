import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: ["Inspect tool activity and replay a selected call through a callback."],
  usage: {
    imports: 'import { ToolAccessMap } from "@/components/ui/tool-access-map"',
    code: "<ToolAccessMap title={title} agent={agent} items={items} replay={replay} replayLabel={replayLabel} />",
  },
  examples: [],
  api: [
    {
      name: "ToolAccessMap",
      props: [
        {
          name: "title",
          type: "string",
          required: true,
        },
        {
          name: "agent",
          type: "DiagramNode",
          required: true,
        },
        {
          name: "items",
          type: "readonly (DiagramNode & { calls: readonly { id: string; label: string }[] })[]",
          required: true,
        },
        {
          name: "replay",
          type: "(id: string) => void",
          required: true,
        },
        {
          name: "replayLabel",
          type: "string",
          required: true,
        },
        { name: "class", type: "string", description: "Classes for the root element." },
      ],
    },
  ],
  accessibility: ["Tab to a node and press Enter or Space to inspect its connections."],
} satisfies ComponentDoc;
