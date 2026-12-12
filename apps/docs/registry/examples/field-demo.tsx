import { createSignal } from "solid-js";
import { Button } from "@ashlar-ui/ui/components/button";
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from "@ashlar-ui/ui/components/field";
import { Input } from "@ashlar-ui/ui/components/input";

export default function FieldDemo() {
  const [email, setEmail] = createSignal("");
  const [error, setError] = createSignal<string>();
  return (
    <form
      novalidate
      class="flex w-80 max-w-full flex-col gap-4"
      onSubmit={(e) => {
        e.preventDefault();
        setError(/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email()) ? undefined : "Enter a valid email address.");
      }}
    >
      <FieldGroup>
        <Field>
          <FieldLabel>Workspace name</FieldLabel>
          <Input value="Northwind" />
          <FieldDescription>Shown in invites and on invoices.</FieldDescription>
        </Field>
        <Field invalid={!!error()} required>
          <FieldLabel>Billing email</FieldLabel>
          <Input
            type="email"
            value={email()}
            placeholder="billing@company.com"
            onInput={(e) => {
              setEmail(e.currentTarget.value);
              if (error()) setError(undefined);
            }}
          />
          <FieldError>{error()}</FieldError>
        </Field>
      </FieldGroup>
      <Button type="submit" class="self-start">
        Save
      </Button>
    </form>
  );
}
