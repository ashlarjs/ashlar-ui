import { For } from "solid-js";
import { Button } from "@ashlar-ui/ui/components/button";
import {
  BottomSheet,
  BottomSheetBody,
  BottomSheetContent,
  BottomSheetDescription,
  BottomSheetHeader,
  BottomSheetTitle,
  BottomSheetTrigger,
} from "@ashlar-ui/ui/components/bottom-sheet";

const places = [
  "Fushimi Inari", "Kiyomizu-dera", "Nishiki Market", "Arashiyama bamboo grove", "Kinkaku-ji", "Gion at dusk",
  "Philosopher's Path", "Nanzen-ji aqueduct", "Pontocho alley", "Tofuku-ji maples", "Kyoto Station roof", "Ginkaku-ji",
  "Kurama onsen", "Daitoku-ji", "Sanjusangen-do", "Kamo river steps", "Heian Shrine", "Ohara village",
];

export default function BottomSheetScrollingContent() {
  return (
    <BottomSheet snapPoints={[0.55, 0.92]}>
      <BottomSheetTrigger as={Button} variant="secondary">Saved places</BottomSheetTrigger>
      <BottomSheetContent>
        <BottomSheetHeader>
          <BottomSheetTitle>Saved in Kyoto</BottomSheetTitle>
          <BottomSheetDescription>{places.length} places. The list scrolls; the handle and header still drag the sheet.</BottomSheetDescription>
        </BottomSheetHeader>
        <BottomSheetBody>
          <ol class="flex flex-col">
            <For each={places}>
              {(place, i) => (
                <li class="flex items-center gap-3 border-b border-border/50 py-3 last:border-0">
                  <span class="w-5 text-end text-ui-xs text-muted-foreground tabular-nums">{i() + 1}</span>
                  <span>{place}</span>
                </li>
              )}
            </For>
          </ol>
        </BottomSheetBody>
      </BottomSheetContent>
    </BottomSheet>
  );
}
