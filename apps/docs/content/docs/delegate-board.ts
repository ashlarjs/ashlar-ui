import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: ["Assign work to available team members and compare their workload."],
  usage: {
    imports: 'import { DelegateBoard } from "@/components/ui/delegate-board"',
    code: "<DelegateBoard nowMin={nowMin} mode={mode} onModeChange={onModeChange} queue={queue} agents={agents} onAssign={onAssign} labels={labels} />",
  },
  examples: [],
  api: [
    {
      name: "DelegateBoard",
      props: [
        { name: "nowMin", type: "number", required: true },
        { name: "mode", type: "DelegateMode", required: true },
        { name: "onModeChange", type: "(mode: DelegateMode) => void", required: true },
        { name: "queue", type: "DelegateTask[]", required: true },
        { name: "agents", type: "DelegateAgent[]", required: true },
        { name: "onAssign", type: "(taskId: string, agentId: string) => void", required: true },
        { name: "onUnassign", type: "(taskId: string, agentId: string) => void" },
        { name: "formatTime", type: "(minutes: number) => string" },
        { name: "labels", type: "DelegateBoardLabels", required: true },
        { name: "class", type: "string" },
      ],
    },
    {
      name: "DelegateTask",
      props: [
        { name: "id", type: "string", required: true },
        { name: "title", type: "string", required: true },
        { name: "durationMin", type: "number", required: true },
        { name: "tag", type: "string" },
      ],
    },
    {
      name: "DelegateAgent",
      props: [
        { name: "id", type: "string", required: true },
        { name: "name", type: "string", required: true },
        { name: "role", type: "string" },
        { name: "busyUntilMin", type: "number", required: true },
        { name: "activeTasks", type: "DelegateTask[]", required: true },
      ],
    },
    {
      name: "DelegateBoardLabels",
      props: [
        { name: "title", type: "string", required: true },
        { name: "modeManual", type: "string", required: true },
        { name: "modeAuto", type: "string", required: true },
        { name: "queueTitle", type: "string", required: true },
        { name: "queueEmpty", type: "string", required: true },
        { name: "freeNow", type: "string", required: true },
        { name: "busyUntil", type: "string", required: true },
        { name: "nextUp", type: "string", required: true },
        { name: "minUnit", type: "string", required: true },
        { name: "autoHint", type: "string", required: true },
        { name: "dragHint", type: "string", required: true },
        { name: "unassignAria", type: "string", required: true },
      ],
    },
  ],
} satisfies ComponentDoc;
