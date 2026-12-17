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
      {/* Inset by the pill's end caps (half its height), so each bar sits over the values the thumbs reach. */}
      <div aria-hidden="true" class="mb-2 flex h-14 items-end gap-1 px-4">
        <For each={counts}>
          {(count, i) => (
            <span
              class="flex-1 rounded-sm bg-foreground/10 transition-colors duration-quick data-selected:bg-primary/75 dark:data-selected:bg-[color-mix(in_oklab,var(--primary)_55%,var(--muted))]"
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
