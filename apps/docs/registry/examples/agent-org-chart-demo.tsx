import { AgentOrgChart } from "@ashlar-ui/ui/components/agent-org-chart";
export default function Demo() {
  return (
    <div class="w-full min-w-0 max-w-2xl">
      <AgentOrgChart
        title="Agent Org Chart"
        members={[
          { id: "a", label: "Mei", role: "Owner" },
          { id: "b", owner: "a", label: "Reviewer", role: "Agent" },
          { id: "c", owner: "b", label: "Copy desk", role: "Agent" },
        ]}
      />
    </div>
  );
}
