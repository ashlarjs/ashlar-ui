import { Slider } from "@ashlar-ui/ui/components/slider";

export default function SliderTicks() {
  return (
    <div class="w-72 max-w-full pt-8">
      <Slider defaultValue={1} min={0.5} max={2} step={0.25} ticks thumbShape="bar"
        showValue="always" formatValue={(v) => `${v}×`} aria-label="Playback speed" />
      <div aria-hidden="true" class="flex justify-between text-ui-sm text-muted-foreground tabular-nums">
        <span>0.5×</span><span>2×</span>
      </div>
    </div>
  );
}
