import { Combobox, ComboboxContent, ComboboxInput } from "@ashlar-ui/ui/components/combobox";
import { Field, FieldLabel } from "@ashlar-ui/ui/components/field";

const timezones = [
  { value: "utc", label: "UTC" },
  { value: "lon", label: "London" },
  { value: "ber", label: "Berlin" },
  { value: "ist", label: "Istanbul" },
  { value: "dxb", label: "Dubai" },
  { value: "del", label: "New Delhi" },
  { value: "sgp", label: "Singapore" },
  { value: "tyo", label: "Tokyo" },
  { value: "syd", label: "Sydney" },
  { value: "nyc", label: "New York" },
  { value: "chi", label: "Chicago" },
  { value: "lax", label: "Los Angeles" },
];

export default function ComboboxDemo() {
  return (
    <Field class="w-64 max-w-full">
      <FieldLabel>Time zone</FieldLabel>
      <Combobox options={timezones} optionValue="value" optionTextValue="label" optionLabel="label" placeholder="Search cities…">
        <ComboboxInput />
        <ComboboxContent emptyText="No city found" />
      </Combobox>
    </Field>
  );
}
