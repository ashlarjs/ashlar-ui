import { createSignal, For } from "solid-js";
import { Checkbox } from "@ashlar-ui/ui/components/checkbox";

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
      <For each={tasks()}>
        {(task) => (
          <Checkbox
            checked={task.done}
            onChange={(checked) => setTasks((prev) => prev.map((t) => (t.id === task.id ? { ...t, done: checked } : t)))}
            label={<span class={task.done ? "font-normal text-muted-foreground line-through" : "font-normal"}>{task.label}</span>}
          />
        )}
      </For>
    </div>
  );
}
