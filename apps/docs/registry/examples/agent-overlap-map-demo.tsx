import { AgentOverlapMap } from "@ashlar-ui/ui/components/agent-overlap-map";
export default function Demo() {
  return (
    <div class="w-full min-w-0 max-w-2xl">
      <AgentOverlapMap
        title="Agent Overlap Map"
        agents={[
          { id: "a", label: "Editor" },
          { id: "b", label: "Designer" },
        ]}
        conflicts={[
          {
            id: "c",
            label: "Cover",
            priority: 2,
            owners: ["a", "b"],
            detail: "Both drafts changed the title.",
          },
        ]}
      />
    </div>
  );
}
