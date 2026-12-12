import { createSignal } from "solid-js";
import { SegmentedControl } from "@ashlar-ui/ui/components/segmented-control";

/** `allowDeselect` lets a click on the selected segment clear the value; `disabled` skips an option. */
export default function SegmentedControlDeselect() {
  const [grade, setGrade] = createSignal("b");
  return (
    <div class="flex flex-col items-start gap-2">
      <SegmentedControl
        ariaLabel="Grade"
        allowDeselect
        value={grade()}
        onChange={setGrade}
        options={[
          { value: "a", label: "A" },
          { value: "b", label: "B" },
          { value: "c", label: "C" },
          { value: "f", label: "F", disabled: true },
        ]}
      />
      <span class="text-ui-sm text-muted-foreground">Selected: {grade() || "none"}</span>
    </div>
  );
}
