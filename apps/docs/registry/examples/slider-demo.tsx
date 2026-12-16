import { createSignal } from "solid-js";
import { Button } from "@ashlar-ui/ui/components/button";
import { Slider } from "@ashlar-ui/ui/components/slider";
import { Volume2Icon, VolumeXIcon } from "@ashlar-ui/ui/icons";

export default function SliderDemo() {
  const [volume, setVolume] = createSignal(60);
  let previous = 60;
  function toggleMute() {
    if (volume()) previous = volume();
    setVolume(volume() ? 0 : previous);
  }
  return (
    <div class="group flex w-80 max-w-full items-center gap-4 text-ui font-medium tabular-nums">
      <Button variant="ghost" size="icon" class="rounded-full" onClick={toggleMute} aria-label={volume() ? "Mute" : "Unmute"}>
        {volume() ? <Volume2Icon class="size-5" /> : <VolumeXIcon class="size-5" />}
      </Button>
      <Slider value={volume()} onChange={setVolume} thumbShape="bar" ticks={11}
        showValue="drag" formatValue={(v) => `${v}%`} aria-label="Volume" />
      <output class="w-11 shrink-0 text-end group-has-[[data-dragging]]:opacity-0">
        {volume()}%</output>
    </div>
  );
}
