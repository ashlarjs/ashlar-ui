import { ToolCallsNetwork } from "@ashlar-ui/ui/components/tool-calls-network";
export default function Demo() {
  return (
    <div class="w-full min-w-0 max-w-xl">
      <ToolCallsNetwork
        title="Tool Calls Network"
        search="Filter calls"
        sort="Longest first"
        format={(n) => n + " ms"}
        spans={[
          { id: "0", label: "Read", start: 0, duration: 14, detail: "Input" },
          { id: "1", label: "Draft", start: 14, duration: 18, detail: "Outline" },
          { id: "2", label: "Review", start: 32, duration: 31, detail: "Check sources" },
          { id: "3", label: "Publish", start: 63, duration: 11, detail: "Delivery" },
        ]}
      />
    </div>
  );
}
