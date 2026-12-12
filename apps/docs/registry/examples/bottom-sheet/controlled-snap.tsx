import { For, createSignal } from "solid-js"
import { Button } from "@ashlar-ui/ui/components/button"
import {
  BottomSheet,
  BottomSheetBody,
  BottomSheetContent,
  BottomSheetHeader,
  BottomSheetTitle,
  BottomSheetTrigger,
} from "@ashlar-ui/ui/components/bottom-sheet"

const SNAPS = [0.3, 0.6, 0.9]
const names = ["Peek", "Half", "Full"]

export default function BottomSheetControlledSnap() {
  const [snap, setSnap] = createSignal(0)

  return (
    <BottomSheet snapPoints={SNAPS} snap={snap()} onSnapChange={setSnap}>
      <BottomSheetTrigger as={Button} variant="secondary">Nearby stations</BottomSheetTrigger>
      <BottomSheetContent>
        <BottomSheetHeader>
          <BottomSheetTitle>3 stations within 500 m</BottomSheetTitle>
        </BottomSheetHeader>
        <BottomSheetBody class="flex flex-col gap-4">
          <div class="flex gap-2">
            <For each={names}>{(name, i) => (
              <Button size="sm" variant={snap() === i() ? "default" : "secondary"} onClick={() => setSnap(i())}>
                {name}
              </Button>
            )}</For>
          </div>
          <p class="text-muted-foreground">
            Drag the handle or press a button; both update the same snap index.
          </p>
        </BottomSheetBody>
      </BottomSheetContent>
    </BottomSheet>
  );
}
