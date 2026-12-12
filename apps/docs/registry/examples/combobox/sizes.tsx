import { Combobox, ComboboxContent, ComboboxInput } from "@ashlar-ui/ui/components/combobox";

const fruits = ["Apple", "Apricot", "Banana", "Cherry", "Grape", "Mango", "Pear"];

export default function ComboboxSizes() {
  return (
    <div class="flex w-64 max-w-full flex-col gap-3">
      {(["xs", "sm", "default", "lg"] as const).map((size) => (
        <Combobox size={size} options={fruits} placeholder={`Fruit (${size})`}>
          <ComboboxInput aria-label={`Fruit, ${size}`} />
          <ComboboxContent />
        </Combobox>
      ))}
    </div>
  );
}
