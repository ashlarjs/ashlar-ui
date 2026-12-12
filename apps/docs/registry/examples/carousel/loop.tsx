import { For, createSignal } from "solid-js";
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from "@ashlar-ui/ui/components/carousel";

const TIPS = [
  "Press ⌘K anywhere to search.",
  "Drag a column edge to resize it.",
  "Hold Shift to select a range of rows.",
  "Press ? to see every shortcut.",
];

export default function CarouselLoop() {
  const [index, setIndex] = createSignal(0);
  return (
    <Carousel loop onIndexChange={setIndex} class="w-full max-w-sm" aria-label="Tips">
      <CarouselContent>
        <For each={TIPS}>
          {(t) => (
            <CarouselItem>
              <div class="grid h-24 place-items-center rounded-xl bg-card px-6 text-center text-ui shadow-raised">{t}</div>
            </CarouselItem>
          )}
        </For>
      </CarouselContent>
      <div class="mt-3 flex items-center justify-between">
        <span class="text-ui-sm text-muted-foreground tabular-nums">Tip {index() + 1} of {TIPS.length}</span>
        <div class="flex gap-1.5">
          <CarouselPrevious />
          <CarouselNext />
        </div>
      </div>
    </Carousel>
  );
}
