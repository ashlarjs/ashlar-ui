import { createSignal } from "solid-js";
import { Radio, RadioGroup } from "@ashlar-ui/ui/components/radio";

export default function RadioHorizontal() {
  const [size, setSize] = createSignal("m");
  return (
    <div class="flex flex-col gap-3">
      <RadioGroup orientation="horizontal" value={size()} onChange={setSize} aria-label="Size" class="gap-5">
        <Radio value="s" label="S" />
        <Radio value="m" label="M" />
        <Radio value="l" label="L" />
        <Radio value="xl" label="XL" />
      </RadioGroup>
      <p class="text-ui-sm text-muted-foreground">Selected: {size().toUpperCase()}</p>
    </div>
  );
}
