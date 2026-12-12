import { RangeSliderInline } from "@ashlar-ui/ui/components/range-slider-inline";

export default function RangeSliderInlineDemo() {
  return (
    <div class="flex w-80 max-w-full flex-col gap-3">
      <RangeSliderInline label="Temperature" min={0} max={2} step={0.1} defaultValue={0.7} formatValue={(v) => v.toFixed(1)} />
      <RangeSliderInline label="Max tokens" min={256} max={8192} step={256} defaultValue={2048} formatValue={(v) => v.toLocaleString("en-US")} />
    </div>
  );
}
