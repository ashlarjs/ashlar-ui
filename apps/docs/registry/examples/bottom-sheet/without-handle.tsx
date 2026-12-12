import { createSignal } from "solid-js"
import { Button } from "@ashlar-ui/ui/components/button"
import {
  BottomSheet,
  BottomSheetBody,
  BottomSheetContent,
  BottomSheetFooter,
  BottomSheetHeader,
  BottomSheetTitle,
} from "@ashlar-ui/ui/components/bottom-sheet"

export default function BottomSheetWithoutHandle() {
  const [open, setOpen] = createSignal(false)

  return (
    <>
      <Button variant="secondary" onClick={() => setOpen(true)}>
        Filters
      </Button>
      <BottomSheet open={open()} onOpenChange={setOpen} snapPoints={[0.5]}>
        <BottomSheetContent showHandle={false}>
          <BottomSheetHeader class="pt-6">
            <BottomSheetTitle>Filters</BottomSheetTitle>
          </BottomSheetHeader>
          <BottomSheetBody class="text-muted-foreground">
            No grip here: the sheet itself is still a drag zone, and Esc or the backdrop closes the sheet.
          </BottomSheetBody>
          <BottomSheetFooter>
            <Button variant="ghost" onClick={() => setOpen(false)}>
              Reset
            </Button>
            <Button onClick={() => setOpen(false)}>Show 24 results</Button>
          </BottomSheetFooter>
        </BottomSheetContent>
      </BottomSheet>
    </>
  );
}
