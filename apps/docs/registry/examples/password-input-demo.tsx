import { Field, FieldDescription, FieldLabel } from "@ashlar-ui/ui/components/field";
import { PasswordInput } from "@ashlar-ui/ui/components/password-input";

export default function PasswordInputDemo() {
  return (
    <Field class="w-72 max-w-full">
      <FieldLabel>Password</FieldLabel>
      <PasswordInput autocomplete="new-password" placeholder="At least 12 characters" />
      <FieldDescription>Use a passphrase you don't use anywhere else.</FieldDescription>
    </Field>
  );
}
