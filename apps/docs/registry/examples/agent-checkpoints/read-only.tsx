import { AgentCheckpoints } from "@ashlar-ui/ui/components/agent-checkpoints";
export default function Demo() {
  return (
    <div class="w-full min-w-0 max-w-2xl">
      <AgentCheckpoints
        title="Read only"
        steps={[
          { id: "a", label: "Plan", parents: [] },
          { id: "b", label: "Math", parents: ["a"], lane: 0 },
          { id: "c", label: "Language", parents: ["a"], lane: 1 },
          { id: "d", label: "Combine", parents: ["b", "c"], active: true },
        ]}
      />
    </div>
  );
}
