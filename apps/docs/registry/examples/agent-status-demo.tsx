import { For } from "solid-js";
import { AgentStatus } from "@ashlar-ui/ui/components/agent-status";

export default function AgentStatusDemo() {
  return (
    <div class="flex flex-wrap items-center gap-2">
      <For each={["working", "waiting", "failed", "done", "idle"] as const}>
        {(status) => <AgentStatus status={status} />}
      </For>
    </div>
  );
}
