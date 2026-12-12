import { createSignal } from "solid-js";
import { Slider } from "@ashlar-ui/ui/components/slider";

export default function SliderDemo() {
  const [volume, setVolume] = createSignal(40);
  return (
    <div class="flex w-72 max-w-full flex-col gap-3">
      <div class="flex justify-between text-ui">
        <span id="volume-label" class="font-medium">Volume</span>
        <span class="text-muted-foreground tabular-nums">{volume()}%</span>
      </div>
      <Slider value={volume()} onChange={setVolume} aria-labelledby="volume-label" />
    </div>
  );
}
