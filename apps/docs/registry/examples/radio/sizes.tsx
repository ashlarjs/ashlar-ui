import { For } from "solid-js";
import { Radio, RadioGroup } from "@ashlar-ui/ui/components/radio";

export default function RadioSizes() {
  return (
    <div class="flex gap-8">
      <For each={["sm", "default", "lg"] as const}>
        {(size) => (
          <RadioGroup size={size} defaultValue="a" aria-label={`Options, ${size}`}>
            <Radio value="a" label="First" />
            <Radio value="b" label="Second" />
          </RadioGroup>
        )}
      </For>
    </div>
  );
}
