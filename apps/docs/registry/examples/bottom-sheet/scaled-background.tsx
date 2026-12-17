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

export default function BottomSheetScaledBackground() {
  return (
    <div data-drawer-wrapper class="flex w-72 max-w-full flex-col gap-3 surface-card p-5 transition-[scale,border-radius]">
      <div class="flex flex-col gap-1">
        <span class="text-ui-sm text-muted-foreground">Friday · Kyoto</span>
        <span class="text-lg font-semibold">Fushimi Inari at sunrise</span>
      </div>
      <p class="text-ui text-muted-foreground">This card is marked data-drawer-wrapper, so it draws back behind the sheet.</p>
      <BottomSheet snapPoints={[0.45]} scaleBackground>
        <BottomSheetTrigger as={Button} variant="secondary">Details</BottomSheetTrigger>
        <BottomSheetContent>
          <BottomSheetHeader>
            <BottomSheetTitle>Fushimi Inari</BottomSheetTitle>
            <BottomSheetDescription>Open all night. The upper gates are quietest before 7:00.</BottomSheetDescription>
          </BottomSheetHeader>
          <BottomSheetBody class="text-muted-foreground">JR Nara line to Inari, 5 min from Kyoto Station.</BottomSheetBody>
          <BottomSheetFooter>
            <BottomSheetClose as={Button} class="w-full">Close</BottomSheetClose>
          </BottomSheetFooter>
        </BottomSheetContent>
      </BottomSheet>
    </div>
  );
}
