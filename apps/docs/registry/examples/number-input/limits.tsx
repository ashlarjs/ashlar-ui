import { createSignal } from "solid-js";
import { Field, FieldDescription, FieldLabel } from "@ashlar-ui/ui/components/field";
import { NumberInput } from "@ashlar-ui/ui/components/number-input";

export default function NumberInputLimits() {
  const [value, setValue] = createSignal<number | null>(8);
  return (
    <Field class="w-56 max-w-full">
      <FieldLabel>Replicas</FieldLabel>
      <NumberInput value={value()} onChange={setValue} min={1} max={64} step={1} largeStep={8} />
      <FieldDescription>1 to 64. Page Up adds 8. Now {value() ?? "empty"}.</FieldDescription>
    </Field>
  );
}
