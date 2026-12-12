import { Field, FieldDescription, FieldLabel } from "@ashlar-ui/ui/components/field";
import { NumberInput } from "@ashlar-ui/ui/components/number-input";

export default function NumberInputDemo() {
  return (
    <div class="flex w-64 max-w-full flex-col gap-4">
      <Field>
        <FieldLabel>Max tokens per run</FieldLabel>
        <NumberInput defaultValue={32000} min={1000} max={200000} step={1000} unit="tokens" />
        <FieldDescription>The answer stops here.</FieldDescription>
      </Field>
      <Field>
        <FieldLabel>Budget per run</FieldLabel>
        <NumberInput name="budget" prefix="$" defaultValue={25} min={0} max={100} step={5} formatOptions={{ minimumFractionDigits: 2, maximumFractionDigits: 2 }} />
      </Field>
    </div>
  );
}
