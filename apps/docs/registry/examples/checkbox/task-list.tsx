import { createSignal, For } from "solid-js";
import { Checkbox } from "@ashlar-ui/ui/components/checkbox";
import { cn } from "@ashlar-ui/ui/lib/utils";

const initial = [
  { id: "passport", label: "Renew passport", done: true },
  { id: "insurance", label: "Buy travel insurance", done: false },
  { id: "esim", label: "Set up an eSIM for Japan", done: false },
];

export default function CheckboxTaskList() {
  const [tasks, setTasks] = createSignal(initial);
  const left = () => tasks().filter((task) => !task.done).length;

  return (
    <div class="flex w-full max-w-xs flex-col gap-3">
      <p class="text-xs text-muted-foreground tabular-nums">{left()} left before the trip</p>
      {/* Keyed by id: each toggle makes a new task object, and a list keyed by object would remount the row (no check animation). */}
      <For each={tasks()} keyed={(task) => task.id}>
        {(task) => (
          <Checkbox
            checked={task().done}
            onChange={(checked) => setTasks((prev) => prev.map((t) => (t.id === task().id ? { ...t, done: checked } : t)))}
            label={<span class={cn("font-normal transition-colors duration-150 ease-out", task().done && "text-muted-foreground line-through")}>{task().label}</span>}
          />
        )}
      </For>
    </div>
  );
}
