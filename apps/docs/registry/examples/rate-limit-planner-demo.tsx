import { createSignal } from "solid-js";
import { RateLimitPlanner } from "@ashlar-ui/ui/components/rate-limit-planner";
import type { ScheduledRun } from "@ashlar-ui/ui/components/rate-limit-planner";

export default function RateLimitPlannerDemo() {
  const [runs, setRuns] = createSignal<ScheduledRun[]>([
    {
      id: "r-1",
      name: "Inbox triage agent",
      startMinute: 480,
      durationMinutes: 180,
      ratePerMin: 55,
    },
    { id: "r-2", name: "Repo indexer", startMinute: 510, durationMinutes: 240, ratePerMin: 60 },
    { id: "r-3", name: "Lead enrichment", startMinute: 540, durationMinutes: 150, ratePerMin: 45 },
    { id: "r-4", name: "Nightly QA sweep", startMinute: 600, durationMinutes: 210, ratePerMin: 40 },
    { id: "r-5", name: "Digest writer", startMinute: 960, durationMinutes: 120, ratePerMin: 35 },
  ]);

  return (
    <div class="w-full min-w-0 mx-auto max-w-2xl p-4">
      <RateLimitPlanner
        runs={runs()}
        limit={100}
        stepMinutes={15}
        onChange={setRuns}
        labels={{
          title: "Daily API rate-limit planner",
          spreadOut: "Spread out",
          peak: "Peak",
          limit: "Limit",
          unit: "req/m",
          overflow: "over limit",
          underLimit: "Under limit",
          dragHint: "Drag any run bar or use Left/Right arrow keys to reschedule.",
          empty: "No scheduled agent runs.",
        }}
      />
    </div>
  );
}
