import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: ["Inspect revisions, authors, tags and parent links."],
  usage: {
    imports: 'import { CommitTrail } from "@/components/ui/commit-trail"',
    code: "<CommitTrail title={title} events={events} all={all} />",
  },
  examples: [],
  api: [
    {
      name: "CommitTrail",
      props: [
        {
          name: "title",
          type: "string",
          required: true,
        },
        {
          name: "events",
          type: "readonly { id: string; label: string; owner: string; time: string; body: string; parent?: string; recipient?: string; tag?: string; }[]",
          required: true,
        },
        {
          name: "all",
          type: "string",
          required: true,
        },
        { name: "class", type: "string", description: "Classes for the root element." },
      ],
    },
  ],
} satisfies ComponentDoc;
