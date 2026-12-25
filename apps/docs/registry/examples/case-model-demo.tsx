import { CaseModel } from "@ashlar-ui/ui/components/case-model";
import { createSignal } from "solid-js";
export default function Demo() {
  const [tasks, set] = createSignal([
    { id: "1", label: "Collect evidence", requires: [] as string[], done: false },
    { id: "2", label: "Second opinion", requires: ["1"], optional: true, done: false },
    { id: "3", label: "Close case", milestone: true, requires: ["1"], done: false },
  ]);
  return (
    <div class="w-full max-w-lg">
      <CaseModel
        title="Case Model"
        tasks={tasks()}
        plan="Plan"
        complete="Complete"
        onAction={(id, action) =>
          set((v) =>
            v.map((t) => (t.id === id ? { ...t, done: action === "complete", planned: true } : t)),
          )
        }
      />
    </div>
  );
}
