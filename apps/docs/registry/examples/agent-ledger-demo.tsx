import { AgentLedger } from "@ashlar-ui/ui/components/agent-ledger";
import { createSignal } from "solid-js";
export default function Demo() {
  const [changes, set] = createSignal([
    { id: "1", label: "Read source", requires: [] as string[], locked: true, detail: "Archived" },
    { id: "2", label: "Add note", requires: ["1"], detail: "Working copy" },
    { id: "3", label: "Attach image", requires: ["2"], detail: "Uses the new note" },
  ]);
  return (
    <div class="w-full max-w-lg">
      <AgentLedger
        title="Agent Ledger"
        changes={changes()}
        undo="Undo"
        blocked="Locked"
        onUndo={(id) => set((v) => v.filter((n) => n.id !== id))}
      />
    </div>
  );
}
