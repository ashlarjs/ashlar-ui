import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: ["Send instructions to a running agent now or queue them for a later step."],
  usage: {
    imports: 'import { AgentSteering } from "@/components/ui/agent-steering"',
    code: "<AgentSteering status={status} plan={plan} queue={queue} />",
  },
  examples: [],
  api: [
    {
      name: "AgentSteering",
      props: [
        {
          name: "status",
          type: '"working" | "paused" | "idle"',
          required: true,
        },
        {
          name: "plan",
          type: "SteeringPlanItem[]",
          required: true,
        },
        {
          name: "queue",
          type: "SteeringNote[]",
          required: true,
        },
        {
          name: "labels",
          type: "Partial<AgentSteeringLabels>",
        },
        {
          name: "onQueueNote",
          type: "(text: string) => void",
        },
        {
          name: "onInterrupt",
          type: "(text?: string) => void",
        },
        {
          name: "onPromoteNote",
          type: "(noteId: string) => void",
        },
        {
          name: "onDismissNote",
          type: "(noteId: string) => void",
        },
        {
          name: "onResume",
          type: "() => void",
        },
        {
          name: "class",
          type: "string",
        },
      ],
    },
    {
      name: "SteeringPlanItem",
      props: [
        {
          name: "id",
          type: "string",
          required: true,
        },
        {
          name: "title",
          type: "string",
          required: true,
        },
        {
          name: "status",
          type: "SteeringStepStatus",
          required: true,
        },
        {
          name: "steered",
          type: "boolean",
        },
        {
          name: "entering",
          type: "boolean",
        },
      ],
    },
    {
      name: "SteeringNote",
      props: [
        {
          name: "id",
          type: "string",
          required: true,
        },
        {
          name: "text",
          type: "string",
          required: true,
        },
        {
          name: "gliding",
          type: "boolean",
        },
      ],
    },
    {
      name: "AgentSteeringLabels",
      props: [
        {
          name: "heading",
          type: "string",
          required: true,
        },
        {
          name: "statusWorking",
          type: "string",
          required: true,
        },
        {
          name: "statusPaused",
          type: "string",
          required: true,
        },
        {
          name: "statusIdle",
          type: "string",
          required: true,
        },
        {
          name: "queueHeading",
          type: "string",
          required: true,
        },
        {
          name: "glidingTag",
          type: "string",
          required: true,
        },
        {
          name: "steeredTag",
          type: "string",
          required: true,
        },
        {
          name: "interruptedTag",
          type: "string",
          required: true,
        },
        {
          name: "placeholder",
          type: "string",
          required: true,
        },
        {
          name: "queueAction",
          type: "string",
          required: true,
        },
        {
          name: "interruptAction",
          type: "string",
          required: true,
        },
        {
          name: "sendNow",
          type: "string",
          required: true,
        },
        {
          name: "dismiss",
          type: "string",
          required: true,
        },
        {
          name: "resumeAction",
          type: "string",
          required: true,
        },
        {
          name: "emptyQueue",
          type: "string",
          required: true,
        },
      ],
    },
  ],
} satisfies ComponentDoc;
