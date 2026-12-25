import { AgentStateMachine } from "@ashlar-ui/ui/components/agent-state-machine";
export default function Demo() {
  return (
    <div class="w-full min-w-0 max-w-2xl">
      <AgentStateMachine
        title="Agent State Machine"
        states={[
          { id: "a", label: "Start" },
          { id: "b", label: "Check" },
          { id: "c", label: "Retry" },
        ]}
        history={["a", "b", "c", "b", "b", "c"]}
      />
    </div>
  );
}
