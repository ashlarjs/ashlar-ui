import { createSignal } from "solid-js";
import { Button } from "@ashlar-ui/ui/components/button";
import {
  BottomSheet,
  BottomSheetBody,
  BottomSheetClose,
  BottomSheetContent,
  BottomSheetDescription,
  BottomSheetHeader,
  BottomSheetTitle,
} from "@ashlar-ui/ui/components/bottom-sheet";

export default function BottomSheetNonModal() {
  const [open, setOpen] = createSignal(false);
  const [count, setCount] = createSignal(0);
  return (
    <div class="flex flex-col items-center gap-3">
      <div class="flex gap-2">
        <Button variant="secondary" onClick={() => setOpen(!open())}>{open() ? "Hide" : "Show"} directions</Button>
        <Button variant="ghost" onClick={() => setCount(count() + 1)}>Page still works · {count()}</Button>
      </div>
      <BottomSheet open={open()} onOpenChange={setOpen} snapPoints={[0.28]} modal={false}>
        <BottomSheetContent>
          <BottomSheetHeader>
            <BottomSheetTitle>12 min walk to Gion</BottomSheetTitle>
            <BottomSheetDescription>No backdrop and no focus trap: the page behind stays live.</BottomSheetDescription>
          </BottomSheetHeader>
          <BottomSheetBody class="flex items-center justify-between gap-3 text-muted-foreground">
            Turn left on Shijo-dori in 200 m.
            <BottomSheetClose as={Button} size="sm" variant="secondary">End</BottomSheetClose>
          </BottomSheetBody>
        </BottomSheetContent>
      </BottomSheet>
    </div>
  );
}
