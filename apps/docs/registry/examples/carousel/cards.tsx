import { For } from "solid-js";
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from "@ashlar-ui/ui/components/carousel";

const PLANS = [
  { name: "Free", price: "$0", note: "For trying it out" },
  { name: "Team", price: "$12", note: "Per seat, monthly" },
  { name: "Business", price: "$24", note: "SSO and audit log" },
  { name: "Enterprise", price: "Custom", note: "Your own contract" },
  { name: "Education", price: "$0", note: "For classrooms" },
];

export default function CarouselCards() {
  return (
    <Carousel class="w-full max-w-lg" aria-label="Plans">
      <CarouselContent>
        <For each={PLANS}>
          {(p) => (
            <CarouselItem class="basis-1/2 sm:basis-1/3">
              <div class="flex h-28 flex-col justify-between rounded-xl bg-card p-3 shadow-raised">
                <span class="text-ui-sm text-muted-foreground">{p.name}</span>
                <span class="text-xl font-semibold">{p.price}</span>
                <span class="text-ui-sm text-muted-foreground">{p.note}</span>
              </div>
            </CarouselItem>
          )}
        </For>
      </CarouselContent>
      <div class="mt-3 flex justify-end gap-1.5">
        <CarouselPrevious />
        <CarouselNext />
      </div>
    </Carousel>
  );
}
