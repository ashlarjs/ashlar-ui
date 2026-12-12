import { DateRangePicker } from "@ashlar-ui/ui/components/date-range-picker";
import { Field, FieldLabel } from "@ashlar-ui/ui/components/field";

export default function DateRangePickerDemo() {
  return (
    <Field class="w-72 max-w-full">
      <FieldLabel>Stay</FieldLabel>
      <DateRangePicker min={new Date()} placeholder="Check-in – check-out" />
    </Field>
  );
}
