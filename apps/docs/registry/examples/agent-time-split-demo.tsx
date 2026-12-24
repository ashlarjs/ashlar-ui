import { AgentTimeSplit } from "@ashlar-ui/ui/components/agent-time-split";
export default function Demo() {
  return (
    <div class="w-full min-w-0 max-w-lg">
      <AgentTimeSplit
        title="Agent Time Split"
        steps={[
          { id: "a", label: "Search", value: 280, detail: "8 results" },
          { id: "b", label: "Draft", value: 430, detail: "First pass" },
          { id: "c", label: "Review", value: 190, detail: "2 checks" },
        ]}
        format={(n) => n + " s"}
      />
    </div>
  );
}
