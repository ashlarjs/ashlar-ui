import { createSignal } from "solid-js";
import { Button } from "@ashlar-ui/ui/components/button";
import { ValueFlash } from "@ashlar-ui/ui/components/value-flash";

export default function ValueFlashInvert() {
  const [drawdown, setDrawdown] = createSignal(4.2);
  return (
    <div class="flex items-center gap-3 text-ui">
      <span class="text-muted-foreground">Max drawdown</span>
      <ValueFlash value={drawdown()} invert>
        {drawdown().toFixed(1)}%
      </ValueFlash>
      <Button size="sm" variant="secondary" onClick={() => setDrawdown((d) => +(d + 0.6).toFixed(1))}>
        Worse
      </Button>
      <Button size="sm" variant="secondary" onClick={() => setDrawdown((d) => Math.max(0, +(d - 0.6).toFixed(1)))}>
        Better
      </Button>
    </div>
  );
}
