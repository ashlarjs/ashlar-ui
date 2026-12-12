import { For } from "solid-js";
import { NativeSelect, NativeSelectOption } from "@ashlar-ui/ui/components/native-select";

export default function NativeSelectSizes() {
  return (
    <div class="flex w-56 max-w-full flex-col gap-3">
      <For each={["xs", "sm", "default", "lg"] as const}>
        {(size) => (
          <NativeSelect size={size} aria-label={`Sort, ${size}`}>
            <NativeSelectOption>Newest first</NativeSelectOption>
            <NativeSelectOption>Oldest first</NativeSelectOption>
          </NativeSelect>
        )}
      </For>
    </div>
  );
}
