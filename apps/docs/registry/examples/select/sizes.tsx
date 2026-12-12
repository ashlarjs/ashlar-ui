import { For } from "solid-js";
import { Select, SelectContent, SelectTrigger, SelectValue } from "@ashlar-ui/ui/components/select";

const fruits = ["Apple", "Banana", "Cherry", "Grape"];

export default function SelectSizes() {
  return (
    <div class="flex flex-col items-start gap-3">
      <For each={["xs", "sm", "default", "lg"] as const}>
        {(size) => (
          <Select size={size} options={fruits} defaultValue="Apple" aria-label={`Fruit, ${size}`}>
            <SelectTrigger class="w-44">
              <SelectValue />
            </SelectTrigger>
            <SelectContent />
          </Select>
        )}
      </For>
    </div>
  );
}
