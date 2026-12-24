import { SetupGuide } from "@ashlar-ui/ui/components/setup-guide";
import { createSignal } from "solid-js";
export default function Demo() {
  const [items, set] = createSignal([
    { id: "1", label: "Name your workspace", group: "Workspace", done: true },
    { id: "2", label: "Add a colleague", group: "Workspace", done: false },
    { id: "3", label: "Start a draft", group: "First project", done: false },
  ]);
  return (
    <div class="w-full max-w-lg">
      <SetupGuide
        title="Setup Guide"
        tasks={items()}
        onToggle={(id, done) => set((v) => v.map((t) => (t.id === id ? { ...t, done } : t)))}
      />
    </div>
  );
}
