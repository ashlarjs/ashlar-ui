import { createSignal, For } from "solid-js";
import { SegmentedControl } from "@ashlar-ui/ui/components/segmented-control";

const SIZES = ["xs", "sm", "default", "lg"] as const;
const RANGES = [
  { value: "1d", label: "1D" },
  { value: "1w", label: "1W" },
  { value: "1m", label: "1M" },
  { value: "ytd", label: "YTD" },
];

/** Outer heights match Button: 24 / 28 / 32 / 36px. */
export default function SegmentedControlSizes() {
  const [range, setRange] = createSignal("1w");
  return (
    <div class="flex flex-col items-start gap-3">
      <For each={SIZES}>
        {(size) => <SegmentedControl ariaLabel={`Range (${size})`} size={size} value={range()} onChange={setRange} options={RANGES} />}
      </For>
    </div>
  );
}
