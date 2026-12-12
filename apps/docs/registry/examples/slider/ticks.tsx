import { Slider } from "@ashlar-ui/ui/components/slider";

export default function SliderTicks() {
  return (
    <div class="flex w-72 max-w-full flex-col gap-8 pt-8">
      <Slider defaultValue={3} min={1} max={5} step={1} ticks showValue="always" aria-label="Effort" />
      <Slider variant="contained" defaultValue={2} min={0} max={4} ticks aria-label="Detail" />
    </div>
  );
}
