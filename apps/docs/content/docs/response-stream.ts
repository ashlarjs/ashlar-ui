import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: ["Follow a response through generation, interruption and recovery."],
  usage: {
    imports: 'import { ResponseStream } from "@/components/ui/response-stream"',
    code: "<ResponseStream status={status} text={text} labels={labels} />",
  },
  examples: [],
  api: [
    {
      name: "ResponseStream",
      props: [
        {
          name: "status",
          type: '"idle" | "streaming" | "stopped" | "failed" | "done"',
          required: true,
        },
        {
          name: "text",
          type: "string",
          required: true,
        },
        {
          name: "error",
          type: "string",
        },
        {
          name: "meta",
          type: "string",
        },
        {
          name: "checkpoints",
          type: 'Array<{ id: string; wordIndex: number; kind: "stopped" | "failed" | "steered"; detail?: string; }>',
        },
        {
          name: "steers",
          type: "Array<{ id: string; text: string; wordIndex: number; applied: boolean }>",
        },
        {
          name: "queue",
          type: "Array<{ id: string; text: string }>",
        },
        {
          name: "onStop",
          type: "() => void",
        },
        {
          name: "onContinue",
          type: "() => void",
        },
        {
          name: "onRetry",
          type: "() => void",
        },
        {
          name: "onSteer",
          type: "(text: string) => void",
        },
        {
          name: "onEnqueue",
          type: "(text: string) => void",
        },
        {
          name: "onPromoteQueued",
          type: "(id: string) => void",
        },
        {
          name: "onRemoveQueued",
          type: "(id: string) => void",
        },
        {
          name: "labels",
          type: '{ status: Record<"idle" | "streaming" | "stopped" | "failed" | "done", string>; checkpoint: Record<"stopped" | "failed" | "steered", string>; wordsUnit: string; stop: string; continueFromWord: string; retryFromWord: string; steersHeading: string; steerApplied: string; steerPending: string; queueHeading: string; promoteToSteer: string; removeQueued: string; steerAction: string; queueAction: string; inputPlaceholder: string; emptyText: string; }',
          required: true,
        },
        {
          name: "class",
          type: "string",
        },
      ],
    },
  ],
} satisfies ComponentDoc;
