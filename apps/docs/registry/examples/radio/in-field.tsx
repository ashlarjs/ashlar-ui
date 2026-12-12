import { createSignal } from "solid-js";
import { Button } from "@ashlar-ui/ui/components/button";
import { Field, FieldError, FieldLabel } from "@ashlar-ui/ui/components/field";
import { Radio, RadioGroup } from "@ashlar-ui/ui/components/radio";

export default function RadioInField() {
  const [value, setValue] = createSignal<string>();
  const [error, setError] = createSignal<string>();
  return (
    <form
      class="flex flex-col items-start gap-4"
      onSubmit={(e) => {
        e.preventDefault();
        setError(value() ? undefined : "Pick a delivery speed.");
      }}
    >
      <Field invalid={!!error()}>
        <FieldLabel>Delivery</FieldLabel>
        <RadioGroup value={value()} onChange={(v) => (setValue(v), setError(undefined))} size="sm" class="gap-2.5">
          <Radio value="standard" label="Standard · 3–5 days" />
          <Radio value="express" label="Express · next day" />
        </RadioGroup>
        <FieldError>{error()}</FieldError>
      </Field>
      <Button type="submit" size="sm">
        Continue
      </Button>
    </form>
  );
}
