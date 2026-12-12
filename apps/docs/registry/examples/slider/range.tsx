import { createSignal } from "solid-js";
import { Slider } from "@ashlar-ui/ui/components/slider";

export default function SliderRange() {
  const [price, setPrice] = createSignal([20, 80]);
  return (
    <div class="flex w-72 max-w-full flex-col gap-3">
      <p class="text-ui text-muted-foreground tabular-nums">
        ${price()[0]} – ${price()[1]}
      </p>
      <Slider
        value={price()}
        onChange={setPrice}
        minStepsBetweenThumbs={5}
        getThumbLabel={(i) => (i ? "Maximum price" : "Minimum price")}
        aria-label="Price range"
      />
    </div>
  );
}
