import { For } from "solid-js";
import { Slider } from "@ashlar-ui/ui/components/slider";

export default function SliderVertical() {
  const bands = [{ label: "Bass", gain: 3 }, { label: "Mid", gain: -2 }, { label: "Treble", gain: 5 }];
  return (
    <div class="flex gap-8">
      <For each={bands}>
        {(band) => (
          <div class="flex flex-col items-center gap-5 text-ui-sm text-muted-foreground">
            <Slider orientation="vertical" thumbShape="bar" defaultValue={band.gain}
              min={-12} max={12} ticks={7} aria-label={band.label}
              showValue formatValue={(v) => `${v} dB`} class="h-40" />
            {band.label}
          </div>
        )}
      </For>
    </div>
  );
}
