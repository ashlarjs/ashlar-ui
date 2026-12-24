import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: ["Track completion across expandable onboarding sections."],
  usage: {
    imports: 'import { SetupGuide } from "@/components/ui/setup-guide"',
    code: "<SetupGuide title={title} tasks={tasks} onToggle={onToggle} />",
  },
  examples: [],
  api: [
    {
      name: "SetupGuide",
      props: [
        {
          name: "title",
          type: "string",
          required: true,
        },
        {
          name: "tasks",
          type: "readonly { id: string; group: string; label: string; done: boolean; disabled?: boolean }[]",
          required: true,
        },
        {
          name: "onToggle",
          type: "(id: string, done: boolean) => void",
          required: true,
        },
        { name: "class", type: "string", description: "Classes for the root element." },
      ],
    },
  ],
} satisfies ComponentDoc;
