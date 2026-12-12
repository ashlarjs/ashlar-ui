import { createSignal } from "solid-js";
import { Button } from "@ashlar-ui/ui/components/button";
import { Combobox, ComboboxContent, ComboboxInput } from "@ashlar-ui/ui/components/combobox";
import { Field, FieldLabel } from "@ashlar-ui/ui/components/field";

type Owner = { id: string; name: string };
const OWNERS: Owner[] = [
  { id: "ml", name: "Mara Lindqvist" },
  { id: "to", name: "Theo Okafor" },
  { id: "id", name: "Ines Duarte" },
  { id: "km", name: "Kenji Mori" },
];

export default function ComboboxControlled() {
  const [owner, setOwner] = createSignal<Owner | null>(OWNERS[1]);
  return (
    <div class="flex w-64 max-w-full flex-col gap-3">
      <Field>
        <FieldLabel>Owner</FieldLabel>
        <Combobox<Owner> options={OWNERS} optionValue="id" optionTextValue="name" optionLabel="name" value={owner()} onChange={setOwner} placeholder="Pick someone…">
          <ComboboxInput />
          <ComboboxContent />
        </Combobox>
      </Field>
      <div class="flex items-center justify-between text-ui-sm text-muted-foreground">
        <span>Assigned to {owner()?.name ?? "nobody"}</span>
        <Button size="xs" variant="ghost" onClick={() => setOwner(null)}>Clear</Button>
      </div>
    </div>
  );
}
