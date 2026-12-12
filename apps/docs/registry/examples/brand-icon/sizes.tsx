import { For } from "solid-js";
import { BrandIcon } from "@ashlar-ui/ui/components/brand-icon";
import { MARKS } from "../brand-icon-demo";

export default function BrandIconSizes() {
  return (
    <div class="flex items-end gap-5">
      <For each={[14, 18, 24, 32]}>
        {(size) => (
          <div class="flex flex-col items-center gap-1.5">
            <BrandIcon icon={MARKS[3]!.icon} size={size} title="Mono" />
            <span class="font-mono text-ui-xs text-muted-foreground">{size}</span>
          </div>
        )}
      </For>
    </div>
  );
}
