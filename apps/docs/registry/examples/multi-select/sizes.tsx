import { MultiSelect, MultiSelectContent, MultiSelectTrigger } from "@ashlar-ui/ui/components/multi-select";

const colours = ["Red", "Green", "Blue", "Yellow", "Purple"];

export default function MultiSelectSizes() {
  return (
    <div class="flex w-72 max-w-full flex-col gap-3">
      {(["sm", "default", "lg"] as const).map((size) => (
        <MultiSelect size={size} options={colours} defaultValue={["Red", "Blue"]}>
          <MultiSelectTrigger aria-label={`Colours, ${size}`} placeholder="Colours" />
          <MultiSelectContent />
        </MultiSelect>
      ))}
    </div>
  );
}
