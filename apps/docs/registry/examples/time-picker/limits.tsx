import { createSignal } from "solid-js";
import { Field, FieldDescription, FieldLabel } from "@ashlar-ui/ui/components/field";
import { TimePicker } from "@ashlar-ui/ui/components/time-picker";

export default function TimePickerLimits() {
  const [value, setValue] = createSignal<string | null>("10:15");
  return (
    <Field class="w-48 max-w-full">
      <FieldLabel>Pickup slot</FieldLabel>
      <TimePicker value={value()} onChange={setValue} min="08:00" max="18:00" step={15} />
      <FieldDescription>8 am to 6 pm, every 15 minutes. Value: {value() ?? "none"}</FieldDescription>
    </Field>
  );
}
