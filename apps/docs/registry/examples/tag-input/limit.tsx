import { Field, FieldDescription, FieldLabel } from "@ashlar-ui/ui/components/field";
import { TagInput } from "@ashlar-ui/ui/components/tag-input";

export default function TagInputLimit() {
  return (
    <Field class="w-80 max-w-full">
      <FieldLabel>Topics</FieldLabel>
      <TagInput defaultValue={["solid", "tailwind"]} max={3} placeholder="Up to 3 topics" />
      <FieldDescription>Pick up to three.</FieldDescription>
    </Field>
  );
}
