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
import { Field, FieldGroup, FieldLabel } from "@ashlar-ui/ui/components/field";
import { Input } from "@ashlar-ui/ui/components/input";
import { Textarea } from "@ashlar-ui/ui/components/textarea";

export default function BottomSheetForm() {
  return (
    <BottomSheet snapPoints={[0.7]}>
      <BottomSheetTrigger as={Button} variant="secondary">Add a stop</BottomSheetTrigger>
      <BottomSheetContent>
        <BottomSheetHeader>
          <BottomSheetTitle>Add a stop</BottomSheetTitle>
          <BottomSheetDescription>On a phone the sheet lifts above the keyboard while you type.</BottomSheetDescription>
        </BottomSheetHeader>
        <BottomSheetBody>
          <FieldGroup>
            <Field>
              <FieldLabel>Place</FieldLabel>
              <Input placeholder="Nishiki Market" />
            </Field>
            <Field>
              <FieldLabel>Time</FieldLabel>
              <Input type="time" value="12:30" />
            </Field>
            <Field>
              <FieldLabel>Note</FieldLabel>
              <Textarea placeholder="Try the tamagoyaki" rows={3} />
            </Field>
          </FieldGroup>
        </BottomSheetBody>
        <BottomSheetFooter>
          <BottomSheetClose as={Button} variant="ghost">Cancel</BottomSheetClose>
          <BottomSheetClose as={Button}>Add stop</BottomSheetClose>
        </BottomSheetFooter>
      </BottomSheetContent>
    </BottomSheet>
  );
}
