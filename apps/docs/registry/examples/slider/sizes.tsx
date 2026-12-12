import { For } from "solid-js";
import { Slider } from "@ashlar-ui/ui/components/slider";

export default function SliderSizes() {
  return (
    <div class="flex w-72 max-w-full flex-col gap-6">
      <For each={["sm", "default", "lg"] as const}>
        {(size) => <Slider size={size} defaultValue={50} showValue formatValue={(v) => `${v}%`} aria-label={`Level, ${size}`} />}
      </For>
    </div>
  );
}
