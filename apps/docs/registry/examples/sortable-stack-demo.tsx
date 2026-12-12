import { createSignal } from "solid-js";
import { SortableStack, SortableStackContent, SortableStackHandle, SortableStackItem } from "@ashlar-ui/ui/components/sortable-stack";

type Task = { id: string; title: string; due: string };

export default function SortableStackDemo() {
  const [tasks, setTasks] = createSignal<Task[]>([
    { id: "a", title: "Write the release notes", due: "Today" },
    { id: "b", title: "Review the pricing page", due: "Tomorrow" },
    { id: "c", title: "Plan the onboarding call", due: "Fri" },
    { id: "d", title: "Archive old projects", due: "Next week" },
  ]);
  return (
    <SortableStack label="Tasks" items={tasks()} onItemsChange={setTasks} getItemLabel={(t) => t.title} class="max-w-sm">
      {(task) => (
        <SortableStackItem id={task.id}>
          <SortableStackHandle />
          <SortableStackContent>
            <span class="min-w-0 flex-1 truncate">{task.title}</span>
            <span class="text-ui-sm text-muted-foreground">{task.due}</span>
          </SortableStackContent>
        </SortableStackItem>
      )}
    </SortableStack>
  );
}
