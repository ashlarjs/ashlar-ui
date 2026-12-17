import { createSignal, For, Show } from "solid-js";
import {
  BottomSheet,
  BottomSheetBody,
  BottomSheetContent,
  BottomSheetDescription,
  BottomSheetHeader,
  BottomSheetTitle,
} from "@ashlar-ui/ui/components/bottom-sheet";
import { MapPinIcon } from "@ashlar-ui/ui/icons";

const nearby = [
  { name: "Ippodo Tea", detail: "Tea house · 4 min" },
  { name: "Nishiki Market", detail: "Market · 7 min" },
  { name: "Honke Owariya", detail: "Soba · 9 min" },
  { name: "Kyoto Gyoen", detail: "Park · 12 min" },
  { name: "Demachi Futaba", detail: "Sweets · 15 min" },
];

export default function BottomSheetAlwaysVisible() {
  const [panel, setPanel] = createSignal<HTMLElement>();
  return (
    <div
      ref={setPanel}
      class="relative h-[26rem] w-full max-w-md overflow-hidden rounded-3xl bg-[radial-gradient(circle_at_30%_35%,var(--secondary)_0_14%,transparent_15%),radial-gradient(circle_at_70%_25%,var(--secondary)_0_9%,transparent_10%),linear-gradient(115deg,transparent_48%,var(--border)_48%_52%,transparent_52%)] bg-muted/40"
    >
      <MapPinIcon class="absolute top-[30%] left-[45%] size-6 text-primary" />
      <Show when={panel()}>
        {(el) => (
          <BottomSheet defaultOpen dismissible={false} modal={false} container={el()} snapPoints={[0.2, 0.55, 0.92]}>
            <BottomSheetContent>
              <BottomSheetHeader class="pb-2">
                <BottomSheetTitle>Nearby</BottomSheetTitle>
                <BottomSheetDescription>Never closes; rests at its lowest height inside the panel.</BottomSheetDescription>
              </BottomSheetHeader>
              <BottomSheetBody>
                <ul class="flex flex-col">
                  <For each={nearby}>
                    {(place) => (
                      <li class="flex flex-col gap-0.5 border-b border-border/50 py-2.5 last:border-0">
                        <span class="font-medium">{place.name}</span>
                        <span class="text-ui-sm text-muted-foreground">{place.detail}</span>
                      </li>
                    )}
                  </For>
                </ul>
              </BottomSheetBody>
            </BottomSheetContent>
          </BottomSheet>
        )}
      </Show>
    </div>
  );
}
