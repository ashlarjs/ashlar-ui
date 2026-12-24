import { AgentSequence } from "@ashlar-ui/ui/components/agent-sequence";
export default function Demo() {
  return (
    <div class="w-full max-w-lg">
      <AgentSequence
        title="Untrusted content"
        actors={["Editor", "Agent", "Tool"]}
        events={[
          { from: "Editor", to: "Agent", label: "Read", detail: "Document text", untrusted: true },
          { from: "Agent", to: "Tool", label: "Check", detail: "Validation" },
          {
            from: "Tool",
            to: "Agent",
            label: "Result",
            reply: true,
            detail: "Policy decision",
            blocked: true,
          },
        ]}
      />
    </div>
  );
}
