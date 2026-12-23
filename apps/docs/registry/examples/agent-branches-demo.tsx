import { AgentBranches } from "@ashlar-ui/ui/components/agent-branches";
export default function Demo() {
  return (
    <div class="w-full min-w-0 max-w-2xl">
      <AgentBranches
        title="Agent Branches"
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
