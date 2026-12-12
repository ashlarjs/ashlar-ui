import { DatePicker } from "@ashlar-ui/ui/components/date-picker";
import { Field, FieldDescription, FieldLabel } from "@ashlar-ui/ui/components/field";

export default function DatePickerDemo() {
  return (
    <Field class="w-60 max-w-full">
      <FieldLabel>Due date</FieldLabel>
      <DatePicker min={new Date()} name="due" />
      <FieldDescription>Past days can't be picked.</FieldDescription>
    </Field>
  );
}
