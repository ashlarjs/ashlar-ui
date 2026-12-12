import { For } from "solid-js";
import { Loader } from "@ashlar-ui/ui/components/loader";

const VARIANTS = ["spinner", "ring", "dots", "bars", "pulse", "ripple", "orbit", "typing"] as const;

export default function LoaderDemo() {
  return (
    <div class="grid grid-cols-4 gap-6">
      <For each={VARIANTS}>
        {(variant) => (
          <div class="flex flex-col items-center gap-2">
            <Loader variant={variant} />
            <span class="font-mono text-ui-xs text-muted-foreground">{variant}</span>
          </div>
        )}
      </For>
    </div>
  );
}
