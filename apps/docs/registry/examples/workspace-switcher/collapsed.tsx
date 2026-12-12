import { createSignal } from "solid-js";
import { WorkspaceSwitcher } from "@ashlar-ui/ui/components/workspace-switcher";

const workspaces = [
  { id: "northwind", name: "Northwind", plan: "Team" },
  { id: "acme", name: "Acme Robotics", plan: "Enterprise" },
];

export default function WorkspaceSwitcherCollapsed() {
  const [value, setValue] = createSignal("northwind");
  return (
    <div class="w-14 frame-3xl frame-p-2 bg-shell">
      <WorkspaceSwitcher workspaces={workspaces} value={value()} onValueChange={setValue} collapsed />
    </div>
  );
}
