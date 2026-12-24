import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: ["Check a recommendation against explicit policy rules and send feedback."],
  usage: {
    imports: 'import { DecisionLoop } from "@/components/ui/decision-loop"',
    code: "<DecisionLoop title={title} event={event} decision={decision} score={score} rules={rules} manual={manual} automatic={automatic} agree={agree} disagree={disagree} onFeedback={onFeedback} />",
  },
  examples: [],
  api: [
    {
      name: "DecisionLoop",
      props: [
        {
          name: "title",
          type: "string",
          required: true,
        },
        {
          name: "event",
          type: "string",
          required: true,
        },
        {
          name: "decision",
          type: "string",
          required: true,
        },
        {
          name: "score",
          type: "number",
          required: true,
        },
        {
          name: "rules",
          type: "readonly { label: string; passed: boolean }[]",
          required: true,
        },
        {
          name: "manual",
          type: "string",
          required: true,
        },
        {
          name: "automatic",
          type: "string",
          required: true,
        },
        {
          name: "agree",
          type: "string",
          required: true,
        },
        {
          name: "disagree",
          type: "string",
          required: true,
        },
        {
          name: "onFeedback",
          type: "(agree: boolean) => void",
          required: true,
        },
        { name: "class", type: "string", description: "Classes for the root element." },
      ],
    },
  ],
} satisfies ComponentDoc;
