import { For } from "solid-js";
import { BrandIcon } from "@ashlar-ui/ui/components/brand-icon";
import { MARKS } from "../brand-icon-demo";

export default function BrandIconColors() {
  return (
    <div class="flex flex-col gap-3">
      <div class="flex items-center gap-4">
        <span class="w-16 text-ui-xs text-muted-foreground">brand</span>
        <For each={MARKS}>{(item) => <BrandIcon icon={item.icon} title={item.name} size={20} />}</For>
      </div>
      <div class="flex items-center gap-4 text-muted-foreground">
        <span class="w-16 text-ui-xs">current</span>
        <For each={MARKS}>{(item) => <BrandIcon icon={item.icon} title={item.name} color="current" size={20} />}</For>
      </div>
    </div>
  );
}
