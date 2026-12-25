import { AgentConsensus } from "@ashlar-ui/ui/components/agent-consensus";
export default function Demo() {
  return (
    <div class="w-full max-w-lg">
      <AgentConsensus
        title="Agent Consensus"
        rounds={["Draft", "Review", "Final"].map((label, i) => ({
          label,
          votes: [
            {
              name: "Research",
              choice: i ? "Ready" : "Wait",
              why: i ? "Sources verified" : "Needs sources",
            },
            { name: "Design", choice: "Ready", why: "Layout verified" },
            {
              name: "Editor",
              choice: i === 2 ? "Ready" : "Wait",
              why: i === 2 ? "Proof complete" : "Checking the draft",
            },
          ],
        }))}
      />
    </div>
  );
}
