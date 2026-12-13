import { createSignal } from "solid-js";
import { Slider } from "@ashlar-ui/ui/components/slider";
import { Volume2Icon, VolumeXIcon } from "@ashlar-ui/ui/icons";

export default function SliderDemo() {
  const [volume, setVolume] = createSignal(60);
  const [previous, setPrevious] = createSignal(60);
  function toggleMute() {
    if (volume()) setPrevious(volume());
    setVolume(volume() ? 0 : previous());
  }

  return (
    <div class="group flex w-80 max-w-full items-center gap-4">
      <button type="button" onClick={toggleMute} aria-label={volume() ? "Mute" : "Unmute"}
        class="grid size-8 shrink-0 place-items-center rounded-full hover:bg-muted">
        {volume() ? <Volume2Icon class="size-5" /> : <VolumeXIcon class="size-5" />}
      </button>
      <Slider value={volume()} onChange={setVolume} thumbShape="bar" ticks={11}
        showValue formatValue={(v) => `${v}%`} aria-label="Volume" />
      <output class="w-11 shrink-0 text-end text-ui font-medium tabular-nums group-has-[[data-dragging]]:opacity-0">{volume()}%</output>
    </div>
  );
}
