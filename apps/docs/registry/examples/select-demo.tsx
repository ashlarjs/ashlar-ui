import { Field, FieldLabel } from "@ashlar-ui/ui/components/field";
import { Select, SelectContent, SelectTrigger, SelectValue } from "@ashlar-ui/ui/components/select";

const models = [
  { value: "fast", label: "Fast" },
  { value: "balanced", label: "Balanced" },
  { value: "deep", label: "Deep reasoning" },
  { value: "local", label: "On-device", disabled: true },
];

export default function SelectDemo() {
  return (
    <Field class="w-56 max-w-full">
      <FieldLabel>Model</FieldLabel>
      <Select
        options={models}
        optionValue="value"
        optionTextValue="label"
        optionDisabled="disabled"
        defaultValue={models[1]}
        placeholder="Choose a model"
      >
        <SelectTrigger>
          <SelectValue />
        </SelectTrigger>
        <SelectContent />
      </Select>
    </Field>
  );
}
