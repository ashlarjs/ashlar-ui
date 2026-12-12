import { For } from "solid-js";
import { Carousel, CarouselContent, CarouselDots, CarouselItem, CarouselNext, CarouselPrevious } from "@ashlar-ui/ui/components/carousel";

const SLIDES = [
  { src: "/examples/dusk.svg", alt: "Hills at dusk" },
  { src: "/examples/morning.svg", alt: "Hills in the morning" },
  { src: "/examples/night.svg", alt: "Hills at night" },
];

export default function CarouselDemo() {
  return (
    <Carousel class="w-full max-w-md" aria-label="Landscapes">
      <CarouselContent>
        <For each={SLIDES}>
          {(s) => (
            <CarouselItem>
              <img src={s.src} alt={s.alt} class="aspect-video w-full rounded-xl object-cover" />
            </CarouselItem>
          )}
        </For>
      </CarouselContent>
      <div class="mt-3 flex items-center justify-between">
        <CarouselDots />
        <div class="flex gap-1.5">
          <CarouselPrevious />
          <CarouselNext />
        </div>
      </div>
    </Carousel>
  );
}
