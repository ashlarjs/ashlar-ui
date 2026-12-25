import { AgentRouter } from "@ashlar-ui/ui/components/agent-router";
import { createSignal } from "solid-js";
export default function Demo() {
  const [items, set] = createSignal([
    {
      id: "a",
      label: "Cover",
      channel: "Mail",
      destination: "Design",
      score: 0.94,
      reason: "Artwork request",
    },
    {
      id: "b",
      label: "Check brief",
      channel: "Chat",
      destination: "Writing",
      score: 0.53,
      reason: "Unclear assignment",
    },
  ]);
  return (
    <div class="w-full max-w-lg">
      <AgentRouter
        showRequests
        title="Requests by destination"
        threshold={0.8}
        review="Manual review"
        teams={["Design", "Writing"]}
        requests={items()}
        onAssign={(id, team) =>
          set((v) =>
            v.map((x) =>
              x.id === id ? { ...x, destination: team, score: 1, reason: "Assigned by you" } : x,
            ),
          )
        }
      />
    </div>
  );
}
