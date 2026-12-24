import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: ["Validate a multi-step form before moving forward and return to any completed step."],
  usage: {
    imports: 'import { StepperForm } from "@/components/ui/stepper-form"',
    code: "<StepperForm title={title} steps={steps} back={back} next={next} finish={finish} onFinish={onFinish} />",
  },
  examples: [],
  api: [
    {
      name: "StepperForm",
      props: [
        {
          name: "title",
          type: "string",
          required: true,
        },
        {
          name: "steps",
          type: "readonly { id: string; label: string; content: () => JSX.Element; validate?: () => string | undefined; }[]",
          required: true,
        },
        {
          name: "back",
          type: "string",
          required: true,
        },
        {
          name: "next",
          type: "string",
          required: true,
        },
        {
          name: "finish",
          type: "string",
          required: true,
        },
        {
          name: "busy",
          type: "boolean",
        },
        {
          name: "onFinish",
          type: "() => void",
          required: true,
        },
        { name: "class", type: "string", description: "Classes for the root element." },
      ],
    },
  ],
} satisfies ComponentDoc;
