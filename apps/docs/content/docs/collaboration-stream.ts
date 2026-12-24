import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: ["Read messages by sender and respond to a selected thread."],
  usage: {
    imports: 'import { CollaborationStream } from "@/components/ui/collaboration-stream"',
    code: "<CollaborationStream title={title} events={events} reply={reply} onReply={onReply} all={all} />",
  },
  examples: [],
  api: [
    {
      name: "CollaborationStream",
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
          name: "reply",
          type: "string",
          required: true,
        },
        {
          name: "onReply",
          type: "(id: string, text: string) => void",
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
