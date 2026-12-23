import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: ["Pause, resume or redirect an active run from the composer."],
  usage: {
    imports: 'import { RunControls } from "@/components/ui/run-controls"',
    code: "<RunControls status={status} mode={mode} draft={draft} queue={queue} onModeChange={onModeChange} onDraftChange={onDraftChange} onSend={onSend} onStop={onStop} onResume={onResume} onRetry={onRetry} onSteer={onSteer} onQueue={onQueue} labels={labels} />",
  },
  examples: [],
  api: [
    {
      name: "RunControls",
      props: [
        {
          name: "status",
          type: '"idle" | "running" | "stopped" | "failed" | "done"',
          required: true,
        },
        {
          name: "mode",
          type: '"chat" | "act"',
          required: true,
        },
        {
          name: "draft",
          type: "string",
          required: true,
        },
        {
          name: "stoppedAtWord",
          type: "number",
        },
        {
          name: "stoppedWordPreview",
          type: "string",
        },
        {
          name: "error",
          type: "string",
        },
        {
          name: "queue",
          type: "Array<{ id: string; text: string }>",
          required: true,
        },
        {
          name: "onModeChange",
          type: '(mode: "chat" | "act") => void',
          required: true,
        },
        {
          name: "onDraftChange",
          type: "(value: string) => void",
          required: true,
        },
        {
          name: "onSend",
          type: "(text: string) => void",
          required: true,
        },
        {
          name: "onStop",
          type: "() => void",
          required: true,
        },
        {
          name: "onResume",
          type: "() => void",
          required: true,
        },
        {
          name: "onRetry",
          type: "() => void",
          required: true,
        },
        {
          name: "onSteer",
          type: "(text: string) => void",
          required: true,
        },
        {
          name: "onQueue",
          type: "(text: string) => void",
          required: true,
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
          type: '{ status: Record<"idle" | "running" | "stopped" | "failed" | "done", string>; modeGroup: string; chat: string; act: string; chatHint: string; actHint: string; stop: string; resume: string; retry: string; send: string; steer: string; queue: string; wordAnchor: string; queueHeading: string; promoteToSteer: string; removeQueued: string; placeholderIdle: string; placeholderRunning: string; placeholderStopped: string; inputLabel: string; }',
          required: true,
        },
        {
          name: "class",
          type: "string",
        },
      ],
    },
  ],
  notes: [
    {
      title: "Application responsibilities",
      body: "Validate permissions on the server. Update the displayed state after your application acknowledges the action.",
    },
  ],
} satisfies ComponentDoc;
