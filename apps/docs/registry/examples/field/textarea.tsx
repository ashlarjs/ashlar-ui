import { createSignal } from "solid-js";
import { Field, FieldDescription, FieldLabel } from "@ashlar-ui/ui/components/field";
import { Textarea } from "@ashlar-ui/ui/components/textarea";

export default function FieldTextarea() {
  const [bio, setBio] = createSignal("Platform lead.");
  return (
    <Field class="w-80 max-w-full">
      <FieldLabel optional>Bio</FieldLabel>
      <Textarea rows={3} maxlength={160} value={bio()} onInput={(e) => setBio(e.currentTarget.value)} />
      <FieldDescription>{160 - bio().length} characters left.</FieldDescription>
    </Field>
  );
}
