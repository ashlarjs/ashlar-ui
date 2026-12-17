import { Button } from "@ashlar-ui/ui/components/button";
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
} from "@ashlar-ui/ui/components/bottom-sheet";

export default function BottomSheetNested() {
  return (
    <BottomSheet snapPoints={[0.55]}>
      <BottomSheetTrigger as={Button} variant="secondary">Booking</BottomSheetTrigger>
      <BottomSheetContent>
        <BottomSheetHeader>
          <BottomSheetTitle>Hotel Kanra, 3 nights</BottomSheetTitle>
          <BottomSheetDescription>Nov 14 – 17 · Superior twin · Free cancellation until Nov 10</BottomSheetDescription>
        </BottomSheetHeader>
        <BottomSheetBody class="text-muted-foreground">
          Open the policy: this sheet scales back behind it and follows its drag.
        </BottomSheetBody>
        <BottomSheetFooter>
          <BottomSheet snapPoints={[0.42]} nested>
            <BottomSheetTrigger as={Button} variant="ghost">Cancellation policy</BottomSheetTrigger>
            <BottomSheetContent>
              <BottomSheetHeader>
                <BottomSheetTitle>Cancellation policy</BottomSheetTitle>
                <BottomSheetDescription>Free until Nov 10, 23:59 hotel time.</BottomSheetDescription>
              </BottomSheetHeader>
              <BottomSheetBody class="text-muted-foreground">
                After that, the first night is charged. No-shows are charged in full.
              </BottomSheetBody>
              <BottomSheetFooter>
                <BottomSheetClose as={Button} class="w-full">Got it</BottomSheetClose>
              </BottomSheetFooter>
            </BottomSheetContent>
          </BottomSheet>
          <BottomSheetClose as={Button}>Done</BottomSheetClose>
        </BottomSheetFooter>
      </BottomSheetContent>
    </BottomSheet>
  );
}
