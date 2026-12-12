import { For } from "solid-js";
import { LightRays, type LightRaysPreset } from "@ashlar-ui/ui/components/light-rays";

const PRESETS: LightRaysPreset[] = ["default", "silver", "aurora", "minimal"];

export default function LightRaysPresets() {
  return (
    <div class="grid w-full grid-cols-2 gap-3">
      <For each={PRESETS}>
        {(preset) => (
          <div class="relative h-36 overflow-hidden rounded-lg bg-neutral-950">
            <LightRays preset={preset} config={{ background: "#0a0a0a", backgroundAlpha: 1 }} class="absolute inset-0 size-full" />
            <span class="absolute bottom-2 left-3 text-ui-xs text-white/70">{preset}</span>
          </div>
        )}
      </For>
    </div>
  );
}
