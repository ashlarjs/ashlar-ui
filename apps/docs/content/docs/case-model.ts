import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: ["Resolve prerequisites and plan optional work as a case advances."],
  usage: {
    imports: 'import { CaseModel } from "@/components/ui/case-model"',
    code: "<CaseModel title={title} tasks={tasks} plan={plan} complete={complete} onAction={onAction} />",
  },
  examples: [],
  api: [
    {
      name: "CaseModel",
      props: [
        {
          name: "title",
          type: "string",
          required: true,
        },
        {
          name: "tasks",
          type: "readonly { id: string; label: string; requires: string[]; done: boolean; optional?: boolean; planned?: boolean; milestone?: boolean; }[]",
          required: true,
        },
        {
          name: "plan",
          type: "string",
          required: true,
        },
        {
          name: "complete",
          type: "string",
          required: true,
        },
        {
          name: "onAction",
          type: '(id: string, action: "plan" | "complete") => void',
          required: true,
        },
        { name: "class", type: "string", description: "Classes for the root element." },
      ],
    },
  ],
} satisfies ComponentDoc;
