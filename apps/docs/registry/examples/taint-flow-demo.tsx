import { TaintFlow } from "@ashlar-ui/ui/components/taint-flow";
export default function Demo() {
  return (
    <div class="w-full max-w-lg">
      <TaintFlow
        title="Taint Flow"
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
