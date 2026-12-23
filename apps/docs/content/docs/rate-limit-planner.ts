import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: ["Move scheduled work and inspect peaks against the available capacity."],
  usage: {
    imports: 'import { RateLimitPlanner } from "@/components/ui/rate-limit-planner"',
    code: "<RateLimitPlanner runs={runs} limit={limit} onChange={onChange} />",
  },
  examples: [],
  api: [
    {
      name: "RateLimitPlanner",
      props: [
        { name: "runs", type: "readonly ScheduledRun[]", required: true },
        { name: "limit", type: "number", required: true },
        { name: "stepMinutes", type: "number" },
        { name: "onChange", type: "(runs: ScheduledRun[]) => void", required: true },
        { name: "labels", type: "RateLimitPlannerLabels" },
        { name: "class", type: "string" },
      ],
    },
    {
      name: "ScheduledRun",
      props: [
        { name: "id", type: "string", required: true },
        { name: "name", type: "string", required: true },
        { name: "startMinute", type: "number", required: true },
        { name: "durationMinutes", type: "number", required: true },
        { name: "ratePerMin", type: "number", required: true },
      ],
    },
    {
      name: "RateLimitPlannerLabels",
      props: [
        { name: "title", type: "string" },
        { name: "spreadOut", type: "string" },
        { name: "peak", type: "string" },
        { name: "limit", type: "string" },
        { name: "unit", type: "string" },
        { name: "overflow", type: "string" },
        { name: "underLimit", type: "string" },
        { name: "dragHint", type: "string" },
        { name: "empty", type: "string" },
      ],
    },
  ],
} satisfies ComponentDoc;
