import { createSignal } from "solid-js";
import { RangeSliderInline } from "@ashlar-ui/ui/components/range-slider-inline";

export default function RangeSliderInlineSnap() {
  const [value, setValue] = createSignal(40);
  return (
    <div class="flex w-80 max-w-full flex-col gap-2">
      <RangeSliderInline label="Volume" value={value()} onChange={setValue} snapToStops formatValue={(v) => `${Math.round(v)}%`} />
      <p class="text-ui-sm text-muted-foreground">Settles onto the nearest stop on release.</p>
    </div>
  );
}
