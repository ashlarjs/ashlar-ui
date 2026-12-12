import { createSignal } from "solid-js";
import { SegmentedControl } from "@ashlar-ui/ui/components/segmented-control";

/** `tone` colours the selected segment when the value carries meaning; `block` fills the width. */
export default function SegmentedControlTones() {
  const [side, setSide] = createSignal("long");
  return (
    <div class="w-72">
      <SegmentedControl
        ariaLabel="Side"
        block
        value={side()}
        onChange={setSide}
        options={[
          { value: "long", label: "Long", tone: "success" },
          { value: "short", label: "Short", tone: "destructive" },
        ]}
      />
    </div>
  );
}
