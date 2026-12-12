import { Field, FieldLabel } from "@ashlar-ui/ui/components/field";
import { TagInput } from "@ashlar-ui/ui/components/tag-input";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export default function TagInputDemo() {
  return (
    <Field class="w-80 max-w-full">
      <FieldLabel>Invite people</FieldLabel>
      <TagInput
        placeholder="name@example.com"
        avatar
        splitOnSpace
        max={10}
        normalize={(t) => t.trim().toLowerCase()}
        validate={(t) => (EMAIL.test(t) ? true : `"${t}" doesn't look like an email address.`)}
        name="emails"
      />
    </Field>
  );
}
