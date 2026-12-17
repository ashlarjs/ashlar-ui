import { createSignal } from "solid-js";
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
import { Slider } from "@ashlar-ui/ui/components/slider";

export default function BottomSheetHandleOnly() {
  const [budget, setBudget] = createSignal(180);
  const [walk, setWalk] = createSignal(15);
  return (
    <BottomSheet snapPoints={[0.45]} handleOnly>
      <BottomSheetTrigger as={Button} variant="secondary">Filters</BottomSheetTrigger>
      <BottomSheetContent>
        <BottomSheetHeader>
          <BottomSheetTitle>Filter hotels</BottomSheetTitle>
          <BottomSheetDescription>Only the handle drags the sheet, so the sliders keep every touch.</BottomSheetDescription>
        </BottomSheetHeader>
        <BottomSheetBody class="flex flex-col gap-6">
          <div class="flex flex-col gap-2">
            <div class="flex justify-between">
              <span>Max per night</span>
              <span class="text-muted-foreground tabular-nums">${budget()}</span>
            </div>
            <Slider value={budget()} onChange={setBudget} min={60} max={400} step={10} aria-label="Max per night" />
          </div>
          <div class="flex flex-col gap-2">
            <div class="flex justify-between">
              <span>Walk to station</span>
              <span class="text-muted-foreground tabular-nums">{walk()} min</span>
            </div>
            <Slider value={walk()} onChange={setWalk} min={5} max={30} aria-label="Walk to station" />
          </div>
        </BottomSheetBody>
      </BottomSheetContent>
    </BottomSheet>
  );
}
