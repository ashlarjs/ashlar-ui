import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: ["Flag personal data crossing a trust boundary without redaction."],
  usage: {
    imports: 'import { ThreatModel } from "@/components/ui/threat-model"',
    code: "<ThreatModel title={title} systems={systems} flows={flows} />",
  },
  examples: [],
  api: [
    {
      name: "ThreatModel",
      props: [
        {
          name: "title",
          type: "string",
          required: true,
        },
        {
          name: "systems",
          type: "readonly (DiagramNode & { zone: string })[]",
          required: true,
        },
        {
          name: "flows",
          type: "readonly (DiagramEdge & { personal: boolean; redacted: boolean; fix?: string })[]",
          required: true,
        },
        { name: "class", type: "string", description: "Classes for the root element." },
      ],
    },
  ],
  accessibility: ["Tab to a node and press Enter or Space to inspect its connections."],
} satisfies ComponentDoc;
