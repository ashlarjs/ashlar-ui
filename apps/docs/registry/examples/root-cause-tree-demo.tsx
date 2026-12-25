import { RootCauseTree } from "@ashlar-ui/ui/components/root-cause-tree";
export default function Demo() {
  return (
    <div class="w-full min-w-0 max-w-2xl">
      <RootCauseTree
        title="Root Cause Tree"
        causes={[
          { id: "a", label: "Export failed", result: "open" },
          { id: "b", parent: "a", label: "Timeout", result: "dismissed", status: "Ruled out" },
          { id: "c", parent: "a", label: "Missing file", result: "confirmed", status: "Confirmed" },
        ]}
      />
    </div>
  );
}
