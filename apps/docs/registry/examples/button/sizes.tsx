import { For } from "solid-js";
import { Button } from "@ashlar-ui/ui/components/button";
import { ControlSizeContext } from "@ashlar-ui/core/control-size";

const SIZES = ["xs", "sm", "default", "lg"] as const;

/** One ControlSizeContext sizes a whole row; a button's own `size` still wins. */
export default function ButtonSizes() {
  return (
    <div class="flex flex-col items-start gap-3">
      <For each={SIZES}>
        {(size) => (
          <ControlSizeContext value={size}>
            <div class="flex items-center gap-2">
              <Button>Primary</Button>
              <Button variant="secondary">Secondary</Button>
              <Button variant="outline">Outline</Button>
              <span class="w-14 font-mono text-ui-xs text-muted-foreground">{size}</span>
            </div>
          </ControlSizeContext>
        )}
      </For>
    </div>
  );
}
