import { Field, FieldLabel } from "@ashlar-ui/ui/components/field";
import { NumberInput } from "@ashlar-ui/ui/components/number-input";

export default function NumberInputCurrency() {
  return (
    <div class="flex w-56 max-w-full flex-col gap-4">
      <Field>
        <FieldLabel>Monthly budget</FieldLabel>
        <NumberInput defaultValue={1200} step={100} min={0} formatOptions={{ style: "currency", currency: "EUR", maximumFractionDigits: 0 }} />
      </Field>
      <Field>
        <FieldLabel>Timeout</FieldLabel>
        <NumberInput defaultValue={30} step={5} min={5} max={600} unit="s" />
      </Field>
    </div>
  );
}
