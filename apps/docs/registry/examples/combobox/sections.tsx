import { Combobox, ComboboxContent, ComboboxInput, ComboboxLabel } from "@ashlar-ui/ui/components/combobox";
import { Field, FieldLabel } from "@ashlar-ui/ui/components/field";

type City = { value: string; label: string };
type Region = { region: string; cities: City[] };

const REGIONS: Region[] = [
  { region: "Europe", cities: [{ value: "lon", label: "London" }, { value: "ber", label: "Berlin" }, { value: "lis", label: "Lisbon" }] },
  { region: "Asia", cities: [{ value: "hkg", label: "Hong Kong" }, { value: "tyo", label: "Tokyo" }, { value: "sgp", label: "Singapore" }] },
  { region: "Americas", cities: [{ value: "nyc", label: "New York" }, { value: "mex", label: "Mexico City" }, { value: "sao", label: "São Paulo" }] },
];

export default function ComboboxSections() {
  return (
    <Field class="w-64 max-w-full">
      <FieldLabel>Office</FieldLabel>
      <Combobox<City, Region>
        options={REGIONS}
        optionValue="value"
        optionTextValue="label"
        optionLabel="label"
        optionGroupChildren="cities"
        sectionComponent={(p) => <ComboboxLabel>{p.section.rawValue.region}</ComboboxLabel>}
        placeholder="Search offices…"
      >
        <ComboboxInput />
        <ComboboxContent />
      </Combobox>
    </Field>
  );
}
