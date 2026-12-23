import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: ["Move or resize an execution window on a time scale."],
  usage: {
    imports: 'import { RunWindow } from "@/components/ui/run-window"',
    code: "<RunWindow agentName={agentName} value={value} nowMinute={nowMinute} onChange={onChange} />",
  },
  examples: [],
  api: [
    {
      name: "RunWindow",
      props: [
        { name: "agentName", type: "string", required: true },
        { name: "value", type: "RunWindowRange", required: true },
        { name: "nowMinute", type: "number", required: true },
        { name: "pixelMark", type: "readonly string[]" },
        { name: "stepMinutes", type: "number" },
        { name: "minDurationMinutes", type: "number" },
        { name: "onChange", type: "(next: RunWindowRange) => void", required: true },
        { name: "labels", type: "RunWindowLabels" },
        { name: "class", type: "string" },
      ],
    },
    {
      name: "RunWindowRange",
      props: [
        { name: "startMinute", type: "number", required: true },
        { name: "endMinute", type: "number", required: true },
      ],
    },
    {
      name: "RunWindowLabels",
      props: [
        { name: "activeNow", type: "string" },
        { name: "outsideWindow", type: "string" },
        { name: "now", type: "string" },
        { name: "startsIn", type: "string" },
        { name: "endsIn", type: "string" },
        { name: "moveWindow", type: "string" },
        { name: "resizeStart", type: "string" },
        { name: "resizeEnd", type: "string" },
      ],
    },
  ],
} satisfies ComponentDoc;
