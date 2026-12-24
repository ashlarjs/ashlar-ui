import { AgentCheckpoints } from "@ashlar-ui/ui/components/agent-checkpoints";
import { createSignal } from "solid-js";
export default function Demo() {
  const [steps, set] = createSignal([
    { id: "a", label: "Plan", parents: [] as string[], lane: 0, active: false, previous: false },
    { id: "b", label: "Draft", parents: ["a"], lane: 0, active: false, previous: false },
    { id: "c", label: "Verify", parents: ["b"], lane: 0, active: true, previous: false },
  ]);
  return (
    <div class="w-full min-w-0 max-w-2xl">
      <AgentCheckpoints
        title="Agent Checkpoints"
        steps={steps()}
        rewind="Branch here"
        onRewind={(id) =>
          set((prev) => [
            ...prev.map((n) => ({ ...n, previous: true, active: false })),
            {
              id: String(prev.length),
              label: "Attempt " + prev.length,
              parents: [id],
              lane: prev.length - 2,
              active: true,
              previous: false,
            },
          ])
        }
      />
    </div>
  );
}
