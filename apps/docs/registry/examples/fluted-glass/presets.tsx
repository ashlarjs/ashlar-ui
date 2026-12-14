import {
  FLUTED_GLASS_PRESETS,
  FlutedGlass,
  type FlutedGlassPreset,
} from "@ashlar-ui/ui/components/fluted-glass";
import { For } from "solid-js";

const PRESETS = Object.keys(FLUTED_GLASS_PRESETS) as FlutedGlassPreset[];

export default function FlutedGlassPresets() {
  return (
    <div class="grid w-full max-w-3xl grid-cols-2 gap-3 text-foreground sm:grid-cols-5">
      <For each={PRESETS}>
        {(preset) => (
          <FlutedGlass preset={preset} flutes={12} class="aspect-[3/4] rounded-xl">
            <p class="flex h-full items-end p-3 text-ui-sm font-medium capitalize">{preset}</p>
          </FlutedGlass>
        )}
      </For>
    </div>
  );
}
