import { createSignal } from "solid-js";
import { WorkspaceSwitcher } from "@ashlar-ui/ui/components/workspace-switcher";

const workspaces = [
  { id: "northwind", name: "Northwind", plan: "Team · 24 seats" },
  { id: "labs", name: "Northwind Labs", plan: "Solo" },
  { id: "acme", name: "Acme Robotics", plan: "Enterprise" },
];

export default function WorkspaceSwitcherDemo() {
  const [value, setValue] = createSignal("northwind");
  return (
    <div class="w-60 frame-3xl frame-p-2 bg-shell">
      <WorkspaceSwitcher workspaces={workspaces} value={value()} onValueChange={setValue} onCreate={() => {}} />
    </div>
  );
}
