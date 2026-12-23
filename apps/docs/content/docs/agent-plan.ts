import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: ["Edit a run plan, reorder steps and follow execution."],
  usage: {
    imports: 'import { AgentPlan } from "@/components/ui/agent-plan"',
    code: "<AgentPlan steps={steps} phase={phase} />",
  },
  examples: [],
  api: [
    {
      name: "AgentPlan",
      props: [
        { name: "steps", type: "AgentPlanStep[]", required: true },
        { name: "phase", type: "AgentPlanPhase", required: true },
        { name: "labels", type: "Partial<AgentPlanLabels>" },
        { name: "onRenameStep", type: "(id: string, title: string) => void" },
        { name: "onReorderSteps", type: "(fromIndex: number, toIndex: number) => void" },
        { name: "onRemoveStep", type: "(id: string) => void" },
        { name: "onAddStep", type: "(title: string) => void" },
        { name: "onRun", type: "() => void" },
        { name: "onRetryFrom", type: "(id: string) => void" },
        { name: "class", type: "string" },
      ],
    },
    {
      name: "AgentPlanStep",
      props: [
        { name: "id", type: "string", required: true },
        { name: "title", type: "string", required: true },
        { name: "detail", type: "string" },
        { name: "status", type: "AgentPlanStepStatus", required: true },
        { name: "startedAt", type: "number" },
        { name: "durationMs", type: "number" },
        { name: "error", type: "string" },
      ],
    },
    {
      name: "AgentPlanLabels",
      props: [
        { name: "heading", type: "string", required: true },
        { name: "run", type: "string", required: true },
        { name: "running", type: "string", required: true },
        { name: "completed", type: "string", required: true },
        { name: "failed", type: "string", required: true },
        { name: "addStep", type: "string", required: true },
        { name: "addPlaceholder", type: "string", required: true },
        { name: "rename", type: "string", required: true },
        { name: "remove", type: "string", required: true },
        { name: "moveUp", type: "string", required: true },
        { name: "moveDown", type: "string", required: true },
        { name: "retryFrom", type: "string", required: true },
        { name: "empty", type: "string", required: true },
        { name: "dragHandle", type: "string" },
      ],
    },
  ],
} satisfies ComponentDoc;
