import { AgentLog } from "@ashlar-ui/ui/components/agent-log";

export default function AgentLogNested() {
  return (
    <AgentLog
      aria-label="Research steps"
      class="w-80 max-w-full"
      steps={[
        {
          label: "Searched the web",
          steps: [
            { label: "CME margin requirements", detail: "cmegroup.com" },
            { label: "Prop firm drawdown rules", detail: "3 sources" },
          ],
        },
        { label: "Fetched the broker statement", status: "error", detail: "The session expired; sign in again to retry." },
        { label: "Summarising what was found", status: "running" },
      ]}
    />
  );
}
