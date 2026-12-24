import { SegmentedControl } from "@ashlar-ui/ui/components/segmented-control";
import { createSignal } from "solid-js";
import { ConfidenceGate, type ConfidenceDecision } from "@ashlar-ui/ui/components/confidence-gate";

const DECISIONS: ConfidenceDecision[] = [
  {
    id: "d1",
    label: "Refund under $25",
    score: 96,
    category: "Billing",
    outcome: "correct",
    detail: "Matches automated refund policy.",
  },
  {
    id: "d2",
    label: "Password reset verify",
    score: 92,
    category: "Auth",
    outcome: "correct",
    detail: "Device fingerprint and email match.",
  },
  {
    id: "d3",
    label: "Duplicate ticket merge",
    score: 86,
    category: "Support",
    outcome: "correct",
    detail: "Same order ID and reporter.",
  },
  {
    id: "d4",
    label: "Enterprise seat upgrade",
    score: 81,
    category: "Billing",
    outcome: "error",
    detail: "Contract cap requires renewal sign-off.",
  },
  {
    id: "d5",
    label: "Shipping address edit",
    score: 77,
    category: "Logistics",
    outcome: "correct",
    detail: "Carrier label not yet generated.",
  },
  {
    id: "d6",
    label: "Invoice tax exemption",
    score: 71,
    category: "Billing",
    outcome: "correct",
    detail: "VAT ID format valid, registry pending.",
  },
  {
    id: "d7",
    label: "Chargeback dispute draft",
    score: 63,
    category: "Risk",
    outcome: "error",
    detail: "Missing signed delivery receipt.",
  },
  {
    id: "d8",
    label: "Account ownership transfer",
    score: 48,
    category: "Auth",
    outcome: "correct",
    detail: "Requires secondary admin confirmation.",
  },
  {
    id: "d9",
    label: "Custom SLA credit",
    score: 34,
    category: "Support",
    outcome: "correct",
    detail: "Outage duration still under review.",
  },
  {
    id: "d10",
    label: "Data export to third party",
    score: 19,
    category: "Privacy",
    outcome: "correct",
    detail: "Manual compliance approval required.",
  },
];

export default function ConfidenceGateDemo() {
  const [threshold, setThreshold] = createSignal(83);
  const [selectedId, setSelectedId] = createSignal<string | null>("d4");

  return (
    <div class="w-full min-w-0 max-w-2xl mx-auto p-4 space-y-3">
      <SegmentedControl
        size="sm"
        pill={false}
        ariaLabel="Confidence preset"
        value={String(threshold())}
        options={[
          { value: "90", label: "Strict (90%)" },
          { value: "83", label: "Balanced (83%)" },
          { value: "65", label: "Fast (65%)" },
        ]}
        onChange={(v) => setThreshold(Number(v))}
      />
      <ConfidenceGate
        decisions={DECISIONS}
        threshold={threshold()}
        onThresholdChange={setThreshold}
        selectedId={selectedId()}
        onSelectDecision={setSelectedId}
        labels={{
          title: "Confidence Gate",
          thresholdLabel: "Threshold",
          humanReview: "Human check",
          aiAuto: "AI auto",
          scoreUnit: "%",
          errorRisk: "Errors above line",
          empty: "No decisions scored yet.",
          sliderAria: "Confidence threshold percentage",
        }}
      />
    </div>
  );
}
