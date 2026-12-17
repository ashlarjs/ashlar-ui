import { createSignal } from "solid-js";
import { Combobox, ComboboxContent, ComboboxInput } from "@ashlar-ui/ui/components/combobox";
import { Field, FieldLabel } from "@ashlar-ui/ui/components/field";

// Every IANA time zone, over 400 rows. Past 100 options the listbox renders only the rows in view.
const zones = Intl.supportedValuesOf("timeZone");

export default function ComboboxLongList() {
  const [zone, setZone] = createSignal<string | null>("Europe/Lisbon");
  return (
    <Field class="w-64 max-w-full">
      <FieldLabel>Time zone</FieldLabel>
      <Combobox options={zones} value={zone()} onChange={setZone} placeholder="Search time zones…">
        <ComboboxInput />
        <ComboboxContent />
      </Combobox>
    </Field>
  );
}
