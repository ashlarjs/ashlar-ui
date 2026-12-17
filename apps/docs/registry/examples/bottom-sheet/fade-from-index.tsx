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

export default function BottomSheetFadeFromIndex() {
  return (
    <BottomSheet snapPoints={[0.25, 0.55, 0.92]} fadeFromIndex={1}>
      <BottomSheetTrigger as={Button} variant="secondary">Route summary</BottomSheetTrigger>
      <BottomSheetContent>
        <BottomSheetHeader>
          <BottomSheetTitle>Kyoto → Nara, 45 min</BottomSheetTitle>
          <BottomSheetDescription>At the lowest height the page stays bright; drag up and the backdrop darkens from the middle height.</BottomSheetDescription>
        </BottomSheetHeader>
        <BottomSheetBody class="text-muted-foreground">
          Kintetsu Kyoto line, limited express. Change at Yamato-Saidaiji, then two stops to Kintetsu-Nara.
        </BottomSheetBody>
      </BottomSheetContent>
    </BottomSheet>
  );
}
