import { Field, FieldLabel } from "@ashlar-ui/ui/components/field";
import { TimePicker } from "@ashlar-ui/ui/components/time-picker";

export default function TimePickerHourCycle() {
  return (
    <div class="flex w-48 max-w-full flex-col gap-4">
      <Field>
        <FieldLabel>12-hour</FieldLabel>
        <TimePicker defaultValue="14:30" hourCycle={12} />
      </Field>
      <Field>
        <FieldLabel>24-hour</FieldLabel>
        <TimePicker defaultValue="14:30" hourCycle={24} />
      </Field>
    </div>
  );
}
