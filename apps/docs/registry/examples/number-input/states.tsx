import { Field, FieldError, FieldLabel } from "@ashlar-ui/ui/components/field";
import { NumberInput } from "@ashlar-ui/ui/components/number-input";

export default function NumberInputStates() {
  return (
    <div class="flex w-56 max-w-full flex-col gap-4">
      <Field disabled>
        <FieldLabel>Disabled</FieldLabel>
        <NumberInput defaultValue={4} />
      </Field>
      <Field>
        <FieldLabel>Read only</FieldLabel>
        <NumberInput defaultValue={12} readOnly />
      </Field>
      <Field invalid>
        <FieldLabel>Invalid</FieldLabel>
        <NumberInput defaultValue={0} />
        <FieldError>Must be at least 1.</FieldError>
      </Field>
    </div>
  );
}
