import { DUSK_PRESETS, Dusk, type DuskPreset } from "@ashlar-ui/ui/components/dusk";
import { For } from "solid-js";

const PRESETS = Object.keys(DUSK_PRESETS) as DuskPreset[];

export default function DuskPresets() {
  return (
    <div class="dark grid w-full max-w-3xl grid-cols-2 gap-3 text-foreground sm:grid-cols-5">
      <For each={PRESETS}>
        {(preset) => (
          <Dusk preset={preset} class="aspect-[3/4] rounded-xl">
            <p class="flex h-full items-end p-3 text-ui-sm font-medium capitalize">{preset}</p>
          </Dusk>
        )}
      </For>
    </div>
  );
}
