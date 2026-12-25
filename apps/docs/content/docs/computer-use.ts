import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: ["Preview a sequence of browser actions and request control."],
  usage: {
    imports: 'import { ComputerUse } from "@/components/ui/computer-use"',
    code: "<ComputerUse url={url} pageTitle={pageTitle} status={status} control={control} fields={fields} cursor={cursor} steps={steps} onTakeOver={onTakeOver} onHandBack={onHandBack} onFieldChange={onFieldChange} labels={labels} />",
  },
  examples: [],
  api: [
    {
      name: "ComputerUse",
      props: [
        {
          name: "url",
          type: "string",
          required: true,
        },
        {
          name: "pageTitle",
          type: "string",
          required: true,
        },
        {
          name: "status",
          type: '"running" | "paused" | "handover" | "done" | "error"',
          required: true,
        },
        {
          name: "control",
          type: '"agent" | "user"',
          required: true,
        },
        {
          name: "fields",
          type: 'readonly { id: string; label: string; value: string; kind: "text" | "select" | "button"; options?: readonly string[]; span?: 1 | 2; }[]',
          required: true,
        },
        {
          name: "activeFieldId",
          type: "string",
        },
        {
          name: "cursor",
          type: "{ x: number; y: number; clicking?: boolean }",
          required: true,
        },
        {
          name: "steps",
          type: 'readonly { id: string; label: string; detail?: string; state: "done" | "active" | "pending" | "error"; }[]',
          required: true,
        },
        {
          name: "onTakeOver",
          type: "() => void",
          required: true,
        },
        {
          name: "onHandBack",
          type: "() => void",
          required: true,
        },
        {
          name: "onTogglePause",
          type: "() => void",
        },
        {
          name: "onFieldChange",
          type: "(fieldId: string, value: string) => void",
          required: true,
        },
        {
          name: "onFieldAction",
          type: "(fieldId: string) => void",
        },
        {
          name: "labels",
          type: "{ agentBadge: string; userBadge: string; takeOver: string; handBack: string; pause: string; resume: string; stepsToggle: string; statusRunning: string; statusPaused: string; statusHandover: string; statusDone: string; statusError: string; browserRegion: string; }",
          required: true,
        },
        { name: "class", type: "string", description: "Classes for the root element." },
      ],
    },
  ],
} satisfies ComponentDoc;
