import { Slider } from "@ashlar-ui/ui/components/slider";

export default function SliderContained() {
  return (
    <div class="flex w-72 max-w-full flex-col gap-6">
      <Slider variant="contained" defaultValue={65} showValue formatValue={(v) => `${v}%`} aria-label="Brightness" />
      <Slider variant="contained" defaultValue={2} min={0} max={4} ticks aria-label="Detail" />
      <Slider variant="contained" defaultValue={30} disabled aria-label="Locked level" />
    </div>
  );
}
