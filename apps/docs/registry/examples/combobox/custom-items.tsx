import { Combobox, ComboboxContent, ComboboxInput, ComboboxItem } from "@ashlar-ui/ui/components/combobox";
import { Avatar } from "@ashlar-ui/ui/components/avatar";
import { Field, FieldLabel } from "@ashlar-ui/ui/components/field";

type Person = { id: string; name: string; role: string };
const PEOPLE: Person[] = [
  { id: "ml", name: "Mara Lindqvist", role: "Design" },
  { id: "to", name: "Theo Okafor", role: "Engineering" },
  { id: "id", name: "Ines Duarte", role: "Product" },
  { id: "km", name: "Kenji Mori", role: "Support" },
];

export default function ComboboxCustomItems() {
  return (
    <Field class="w-72 max-w-full">
      <FieldLabel>Reviewer</FieldLabel>
      <Combobox<Person>
        options={PEOPLE}
        optionValue="id"
        optionTextValue="name"
        optionLabel="name"
        placeholder="Search people…"
        itemComponent={(p) => (
          <ComboboxItem item={p.item}>
            <Avatar name={p.item.rawValue.name} size="xs" />
            <span class="truncate">{p.item.rawValue.name}</span>
            <span class="ms-auto me-5 text-ui-sm text-muted-foreground">{p.item.rawValue.role}</span>
          </ComboboxItem>
        )}
      >
        <ComboboxInput />
        <ComboboxContent emptyText="Nobody by that name" />
      </Combobox>
    </Field>
  );
}
