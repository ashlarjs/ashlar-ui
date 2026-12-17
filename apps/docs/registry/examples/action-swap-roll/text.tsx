import { createSignal } from "solid-js";
import { Button } from "@ashlar-ui/ui/components/button";
import { ActionSwapRollText } from "@ashlar-ui/ui/components/action-swap-roll";

const steps = ["Queued", "Building", "Deploying", "Live"];

export default function ActionSwapRollTextExample() {
  const [i, setI] = createSignal(0);
  return (
    <div class="flex items-center gap-3">
      <span class="text-ui">
        Status: <ActionSwapRollText value={steps[i()]} class="font-medium">{steps[i()]}</ActionSwapRollText>
      </span>
      <Button size="sm" variant="secondary" onClick={() => setI((i() + 1) % steps.length)}>
        Next
      </Button>
    </div>
  );
}
