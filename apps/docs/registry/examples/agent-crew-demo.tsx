import { AgentCrew } from "@ashlar-ui/ui/components/agent-crew";
export default function Demo() {
  return (
    <div class="w-full min-w-0 max-w-2xl">
      <AgentCrew
        title="Agent Crew"
        crew={[
          { id: "a", label: "Producer", task: "Review", context: "8K", tools: ["Notes"] },
          {
            id: "b",
            lead: "a",
            label: "Writer",
            task: "Outline",
            tools: ["Files"],
            context: "4K",
            running: true,
          },
          { id: "c", lead: "a", label: "Scout", task: "Collect", context: "3K", tools: ["Search"] },
        ]}
      />
    </div>
  );
}
