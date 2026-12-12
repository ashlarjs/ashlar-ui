import { createSignal, onCleanup } from "solid-js";
import { Progress, ProgressLabel, ProgressValue } from "@ashlar-ui/ui/components/progress";

export default function ProgressDemo() {
  const [value, setValue] = createSignal(24);
  const timer = setInterval(() => setValue((v) => (v >= 100 ? 0 : v + 4)), 600);
  onCleanup(() => clearInterval(timer));
  return (
    <div class="flex w-full max-w-sm flex-col gap-6">
      <Progress value={value()}>
        <div class="flex justify-between">
          <ProgressLabel>Uploading</ProgressLabel>
          <ProgressValue />
        </div>
      </Progress>
      <Progress value={null} aria-label="Preparing" />
      <Progress value={100} tone="success" size="sm" aria-label="Done" />
    </div>
  );
}
