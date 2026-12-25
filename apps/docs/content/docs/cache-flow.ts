import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: ["Compare cache hits and misses and inspect request volume by source."],
  usage: {
    imports: 'import { CacheFlow } from "@/components/ui/cache-flow"',
    code: "<CacheFlow title={title} sources={sources} cacheLabel={cacheLabel} hitLabel={hitLabel} missLabel={missLabel} />",
  },
  examples: [],
  api: [
    {
      name: "CacheFlow",
      props: [
        {
          name: "title",
          type: "string",
          required: true,
        },
        {
          name: "sources",
          type: "readonly { id: string; label: string; hits: number; misses: number }[]",
          required: true,
        },
        {
          name: "cacheLabel",
          type: "string",
          required: true,
        },
        {
          name: "hitLabel",
          type: "string",
          required: true,
        },
        {
          name: "missLabel",
          type: "string",
          required: true,
        },
        { name: "class", type: "string", description: "Classes for the root element." },
      ],
    },
  ],
  accessibility: ["Tab to a node and press Enter or Space to inspect its connections."],
} satisfies ComponentDoc;
