import { Field, FieldDescription, FieldLabel } from "@ashlar-ui/ui/components/field";
import { MultiSelect, MultiSelectContent, MultiSelectTrigger } from "@ashlar-ui/ui/components/multi-select";

const labels = [
  { value: "bug", label: "Bug" },
  { value: "feature", label: "Feature" },
  { value: "docs", label: "Docs" },
  { value: "design", label: "Design" },
  { value: "perf", label: "Performance" },
  { value: "a11y", label: "Accessibility" },
];

export default function MultiSelectDemo() {
  return (
    <Field class="w-72 max-w-full">
      <FieldLabel>Labels</FieldLabel>
      <MultiSelect options={labels} optionValue="value" optionTextValue="label" optionLabel="label" defaultValue={[labels[0]!, labels[3]!]}>
        <MultiSelectTrigger placeholder="Add labels…" />
        <MultiSelectContent />
      </MultiSelect>
      <FieldDescription>Backspace in the empty input removes the last label.</FieldDescription>
    </Field>
  );
}
