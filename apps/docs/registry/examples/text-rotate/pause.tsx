import { createSignal } from "solid-js";
import { Button } from "@ashlar-ui/ui/components/button";
import { TextRotate } from "@ashlar-ui/ui/components/text-rotate";

/** Anything that moves on its own for long should be stoppable: wire paused to a control. */
export default function TextRotatePause() {
  const [paused, setPaused] = createSignal(false);
  return (
    <div class="flex items-center gap-3">
      <p class="text-ui-lg">
        Export to <TextRotate class="font-medium" words={["CSV", "Excel", "Parquet", "Google Sheets"]} interval={1800} paused={paused()} />
      </p>
      <Button size="xs" variant="secondary" aria-pressed={paused() ? "true" : "false"} onClick={() => setPaused((p) => !p)}>
        {paused() ? "Play" : "Pause"}
      </Button>
    </div>
  );
}
