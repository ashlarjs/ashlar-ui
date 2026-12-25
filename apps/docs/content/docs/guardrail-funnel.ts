import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: ["Inspect traffic retained or blocked at each policy check."],
  usage: {
    imports: 'import { GuardrailFunnel } from "@/components/ui/guardrail-funnel"',
    code: "<GuardrailFunnel title={title} stages={stages} input={input} />",
  },
  examples: [],
  api: [
    {
      name: "GuardrailFunnel",
      props: [
        {
          name: "title",
          type: "string",
          required: true,
        },
        {
          name: "stages",
          type: "readonly { label: string; passed: number; reason: string }[]",
          required: true,
        },
        {
          name: "input",
          type: "number",
          required: true,
        },
        { name: "class", type: "string", description: "Classes for the root element." },
      ],
    },
  ],
} satisfies ComponentDoc;
