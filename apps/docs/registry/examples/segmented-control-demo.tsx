import { createSignal } from "solid-js";
import { SegmentedControl } from "@ashlar-ui/ui/components/segmented-control";

export default function SegmentedControlDemo() {
  const [cycle, setCycle] = createSignal("monthly");
  return (
    <SegmentedControl
      ariaLabel="Billing cycle"
      value={cycle()}
      onChange={setCycle}
      options={[
        { value: "monthly", label: "Monthly" },
        { value: "yearly", label: "Yearly" },
      ]}
    />
  );
}
