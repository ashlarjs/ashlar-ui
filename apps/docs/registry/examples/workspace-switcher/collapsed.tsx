import { createSignal } from "solid-js";
import { WorkspaceSwitcher } from "@ashlar-ui/ui/components/workspace-switcher";

const workspaces = [
  { id: "northwind", name: "Northwind", plan: "Team" },
  { id: "acme", name: "Acme Robotics", plan: "Enterprise" },
];

export default function WorkspaceSwitcherCollapsed() {
  const [value, setValue] = createSignal("northwind");
  return (
    <div class="w-14 frame-2xl frame-p-2 surface-card">
      <WorkspaceSwitcher workspaces={workspaces} value={value()} onValueChange={setValue} collapsed />
    </div>
  );
}
