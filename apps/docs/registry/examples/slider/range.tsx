import { createSignal, For } from "solid-js";
import { Slider } from "@ashlar-ui/ui/components/slider";

const counts = [2, 4, 7, 11, 9, 13, 19, 25, 21, 16, 13, 18, 14, 10, 7, 9, 12, 10, 6, 5, 8, 5, 4, 2, 3];

export default function SliderRange() {
  const [price, setPrice] = createSignal([40, 144]);
  return (
    <div class="w-80 max-w-full">
      <div class="mb-5 flex items-center justify-between text-ui font-medium">
        Price range
        <output class="tabular-nums">${price()[0]} – ${price()[1]}</output>
      </div>
      <div aria-hidden="true" class="-mb-2 flex h-14 items-end gap-1">
        <For each={counts}>
          {(count, i) => (
            <span
              class="flex-1 rounded-t-sm bg-foreground/10 data-selected:bg-primary/60"
              data-selected={i() * 8 >= price()[0]! && i() * 8 < price()[1]! ? "" : undefined}
              style={{ height: `${count * 4}%` }}
            />
          )}
        </For>
      </div>
      <Slider value={price()} onChange={setPrice} max={200} step={8} minStepsBetweenThumbs={2}
        formatValue={(v) => `$${v}`} getThumbLabel={(i) => (i ? "Maximum price" : "Minimum price")}
        aria-label="Price range" />
    </div>
  );
}
