import { AgentMetroMap } from "@ashlar-ui/ui/components/agent-metro-map";
export default function Demo() {
  return (
    <div class="w-full min-w-0 max-w-2xl">
      <AgentMetroMap
        title="Agent Metro Map"
        stops={[
          { id: "a", label: "Draft", level: 0, lane: 0 },
          { id: "b", label: "Notes", level: 0, lane: 1 },
          { id: "c", label: "Merge", level: 1, lane: 1 },
          { id: "d", label: "Release", level: 2, lane: 0 },
        ]}
        routes={[
          { label: "A", stops: ["a", "c", "d"], current: "d" },
          { label: "B", stops: ["b", "c"], current: "c" },
        ]}
      />
    </div>
  );
}
