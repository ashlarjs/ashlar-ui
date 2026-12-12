import { createSignal } from "solid-js";
import { SwatchPicker, type Swatch } from "@ashlar-ui/ui/components/swatch-picker";

const swatches: Swatch[] = [
  { value: "none", label: "None" },
  { value: "1", label: "Chart 1", color: "var(--chart-1)" },
  { value: "2", label: "Chart 2", color: "var(--chart-2)" },
  { value: "3", label: "Chart 3", color: "var(--chart-3)" },
  { value: "4", label: "Chart 4", color: "var(--chart-4)" },
  { value: "5", label: "Chart 5", color: "var(--chart-5)" },
];

export default function SwatchPickerDemo() {
  const [tag, setTag] = createSignal("2");
  return (
    <div class="flex flex-col gap-4">
      <SwatchPicker label="Tag colour" swatches={swatches} value={tag()} onChange={setTag} />
      <SwatchPicker label="Text colour" variant="letter" swatches={swatches} defaultValue="none" />
    </div>
  );
}
