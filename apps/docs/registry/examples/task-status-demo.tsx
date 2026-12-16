import { createSignal, onCleanup } from "solid-js";
import { Button } from "@ashlar-ui/ui/components/button";
import { RefreshIcon } from "@ashlar-ui/ui/icons";
import { TaskStatus, type TaskStep } from "@ashlar-ui/ui/components/task-status";

const STAGES = ["Reading files", "Compiling", "Applying update"];
const at = (n: number): TaskStep[] =>
  STAGES.map((label, i) => ({ id: String(i), label, state: i < n ? "done" : i === n ? "active" : "pending" }));

export default function TaskStatusDemo() {
  const [steps, setSteps] = createSignal<TaskStep[]>(at(0));
  let timer: ReturnType<typeof setInterval> | undefined;
  // Advance one stage at a time. The writes happen in the timer, never while the component renders.
  const play = () => {
    clearInterval(timer);
    let n = 0;
    timer = setInterval(() => {
      n++;
      setSteps(at(n));
      if (n >= STAGES.length) clearInterval(timer);
    }, 1400);
  };
  const again = () => {
    setSteps(at(0));
    play();
  };
  play();
  onCleanup(() => clearInterval(timer));
  return (
    // The pill sits low, leaving room above for the steps to open into.
    <div class="relative flex min-h-64 w-full items-end justify-center pb-6">
      <Button size="icon-sm" variant="ghost" aria-label="Run again" onClick={again} class="absolute top-0 right-0">
        <RefreshIcon />
      </Button>
      <TaskStatus steps={steps()} defaultOpen />
    </div>
  );
}
