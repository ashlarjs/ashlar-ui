import { createSignal } from "solid-js";
import { ColorPickerPanel } from "@ashlar-ui/ui/components/color-picker";

export default function ColorPickerInline() {
  const [colour, setColour] = createSignal("#be123c");
  return (
    <div class="flex flex-col gap-2">
      <ColorPickerPanel aria-label="Label colour" value={colour()} onChange={setColour} presets={["#be123c", "#0e7490", "#4338ca"]} />
      <p class="text-ui-sm text-muted-foreground tabular-nums">{colour()}</p>
    </div>
  );
}
