import { Button } from "@ashlar-ui/ui/components/button";
import { createMemo, createSignal, For } from "solid-js";
import {
  DecisionTable,
  type DecisionTableColumn,
  type DecisionTableHitPolicy,
  type DecisionTableInputValue,
  type DecisionTableRule,
} from "@ashlar-ui/ui/components/decision-table";

interface RefundRequest {
  id: string;
  label: string;
  amount: number;
  days: number;
  tier: "Standard" | "Pro" | "Enterprise";
  flagged: boolean;
}

const PRESETS: RefundRequest[] = [
  {
    id: "pro-fast",
    label: "HK$ 420 · Pro · Day 5",
    amount: 420,
    days: 5,
    tier: "Pro",
    flagged: false,
  },
  {
    id: "high-val",
    label: "HK$ 6,800 · Enterprise · Day 12",
    amount: 6800,
    days: 12,
    tier: "Enterprise",
    flagged: false,
  },
  {
    id: "flagged",
    label: "HK$ 310 · Standard · Flagged",
    amount: 310,
    days: 2,
    tier: "Standard",
    flagged: true,
  },
];

const INPUT_COLS: DecisionTableColumn[] = [
  { key: "flagged", label: "Risk flag" },
  { key: "amount", label: "Amount", unit: "HK$" },
  { key: "days", label: "Days", unit: "d" },
  { key: "tier", label: "Tier" },
];

const OUTPUT_COLS: DecisionTableColumn[] = [
  { key: "decision", label: "Decision" },
  { key: "sla", label: "SLA" },
];

const LABELS = {
  requestHeading: "Incoming request",
  ruleColumn: "#",
  inputsGroup: "Inputs",
  outputsGroup: "Outputs",
  statusColumn: "Check",
  stepAction: "Step",
  runAction: "Evaluate",
  stopAction: "Pause",
  resetAction: "Reset",
  statusMatch: "Matched",
  statusMiss: "Miss",
  statusChecking: "Checking",
  statusPending: "Queued",
  statusSkipped: "Skipped",
  matchedOutputsHeading: "Decision output",
  noMatchMessage: "No rule matched this request.",
  checkedProgress: "Checked",
};

export default function DecisionTableDemo() {
  const [presetId, setPresetId] = createSignal(PRESETS[0]!.id);
  const [policy, setPolicy] = createSignal<DecisionTableHitPolicy>("F");
  const [checkedCount, setCheckedCount] = createSignal(0);
  const [selectedRuleId, setSelectedRuleId] = createSignal<string | null>(null);

  const activeReq = createMemo(() => PRESETS.find((p) => p.id === presetId()) ?? PRESETS[0]!);

  const requestFields = createMemo<DecisionTableInputValue[]>(() => {
    const r = activeReq();
    return [
      { key: "flagged", label: "Risk flag", value: r.flagged ? "true" : "false" },
      { key: "amount", label: "Amount", value: r.amount.toLocaleString(), unit: "HK$" },
      { key: "days", label: "Elapsed", value: String(r.days), unit: "days" },
      { key: "tier", label: "Customer tier", value: r.tier },
    ];
  });

  const rules = createMemo<DecisionTableRule[]>(() => {
    const r = activeReq();
    return [
      {
        id: "r1",
        conditions: {
          flagged: { expression: "true", matched: r.flagged },
          amount: { expression: "—", matched: true },
          days: { expression: "—", matched: true },
          tier: { expression: "—", matched: true },
        },
        outputs: { decision: "Fraud review", sla: "2h" },
        annotation: "Any flagged account routes directly to Trust & Safety.",
      },
      {
        id: "r2",
        conditions: {
          flagged: { expression: "false", matched: !r.flagged },
          amount: { expression: "<= 1000", matched: r.amount <= 1000 },
          days: { expression: "<= 14", matched: r.days <= 14 },
          tier: { expression: "Pro, Enterprise", matched: r.tier !== "Standard" },
        },
        outputs: { decision: "Auto-approve", sla: "Instant" },
        annotation: "Paid tiers within 14 days and HK$ 1,000 settle automatically.",
      },
      {
        id: "r3",
        conditions: {
          flagged: { expression: "false", matched: !r.flagged },
          amount: { expression: "> 1000", matched: r.amount > 1000 },
          days: { expression: "<= 30", matched: r.days <= 30 },
          tier: { expression: "Enterprise", matched: r.tier === "Enterprise" },
        },
        outputs: { decision: "Finance lead", sla: "4h" },
        annotation: "High-value Enterprise refunds require finance sign-off.",
      },
      {
        id: "r4",
        conditions: {
          flagged: { expression: "false", matched: !r.flagged },
          amount: { expression: "—", matched: true },
          days: { expression: "<= 30", matched: r.days <= 30 },
          tier: { expression: "—", matched: true },
        },
        outputs: { decision: "Support queue", sla: "24h" },
        annotation: "Fallback rule for standard non-flagged refund requests.",
      },
    ];
  });

  return (
    <div class="w-full min-w-0 mx-auto max-w-4xl space-y-3 p-4 text-foreground">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <div class="flex flex-wrap gap-1.5">
          <For each={PRESETS}>
            {(p) => (
              <Button
                size="sm"
                variant="outline"
                type="button"
                aria-pressed={presetId() === p.id ? "true" : "false"}
                onClick={() => {
                  setPresetId(p.id);
                  setCheckedCount(0);
                  setSelectedRuleId(null);
                }}
                class={`rounded-lg border border-border px-2.5 py-1 text-ui-sm outline-none focus-key:underline cursor-pointer ${
                  presetId() === p.id
                    ? "bg-primary text-primary-foreground"
                    : "bg-card text-foreground"
                }`}
              >
                {p.label}
              </Button>
            )}
          </For>
        </div>
        <Button
          size="sm"
          variant="outline"
          type="button"
          onClick={() => {
            setPolicy((v) => (v === "F" ? "C" : "F"));
            setCheckedCount(0);
          }}
        >
          Policy: {policy() === "F" ? "First (F)" : "Collect (C)"}
        </Button>
      </div>

      <DecisionTable
        title="Refund routing policy"
        hitPolicy={policy()}
        hitPolicyLabel={policy() === "F" ? "First match wins" : "Collect all matches"}
        request={requestFields()}
        inputColumns={INPUT_COLS}
        outputColumns={OUTPUT_COLS}
        rules={rules()}
        checkedCount={checkedCount()}
        selectedRuleId={selectedRuleId()}
        labels={LABELS}
        onCheckedCountChange={setCheckedCount}
        onSelectRule={setSelectedRuleId}
      />
    </div>
  );
}
