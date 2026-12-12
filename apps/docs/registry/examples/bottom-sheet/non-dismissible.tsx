import { Button } from "@ashlar-ui/ui/components/button"
import {
  BottomSheet,
  BottomSheetBody,
  BottomSheetClose,
  BottomSheetContent,
  BottomSheetDescription,
  BottomSheetFooter,
  BottomSheetHeader,
  BottomSheetTitle,
  BottomSheetTrigger,
} from "@ashlar-ui/ui/components/bottom-sheet"

export default function BottomSheetNonDismissible() {
  return (
    <BottomSheet snapPoints={[0.45]} dismissible={false}>
      <BottomSheetTrigger as={Button} variant="secondary">Confirm booking</BottomSheetTrigger>
      <BottomSheetContent>
        <BottomSheetHeader>
          <BottomSheetTitle>Book Hotel Gion for 3 nights?</BottomSheetTitle>
          <BottomSheetDescription>Nov 12–15 · $420 total · free cancellation until Nov 10.</BottomSheetDescription>
        </BottomSheetHeader>
        <BottomSheetBody class="text-muted-foreground">
          Dragging down, Esc and the backdrop won't close this sheet. Pick an answer.
        </BottomSheetBody>
        <BottomSheetFooter>
          <BottomSheetClose as={Button} variant="ghost">Cancel</BottomSheetClose>
          <BottomSheetClose as={Button}>Book</BottomSheetClose>
        </BottomSheetFooter>
      </BottomSheetContent>
    </BottomSheet>
  );
}
