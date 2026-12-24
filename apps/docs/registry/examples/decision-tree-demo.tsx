import { createSignal } from "solid-js";
import {
  DecisionTree,
  type DecisionTreeDecision,
  type DecisionTreeNode,
} from "@ashlar-ui/ui/components/decision-tree";

const TREE_NODES: DecisionTreeNode[] = [
  {
    id: "drain-promote",
    label: "Drain writes, then promote Replica B",
    consequence: "Pauses writes briefly so WAL catches up cleanly before cutover.",
    outcome: "~12s write pause · 0 lost commits",
    risk: "low",
    recommended: true,
    children: [
      {
        id: "drain-verify",
        label: "Run checksum verification before reopening",
        consequence: "Confirms zero table drift across billing and sessions.",
        outcome: "+18s recovery · verified integrity",
        risk: "low",
        recommended: true,
      },
      {
        id: "drain-immediate",
        label: "Reopen traffic immediately after promote",
        consequence: "Skips checksum pass to minimize user-visible pause.",
        outcome: "12s total · deferred audit",
        risk: "medium",
      },
    ],
  },
  {
    id: "force-promote",
    label: "Force-promote Replica A right now",
    consequence: "Restores writes immediately but drops 14s of unshipped transactions.",
    outcome: "0s pause · ~230 commits lost",
    risk: "high",
    children: [
      {
        id: "force-reconcile",
        label: "Replay lost commits from Kafka dead-letter",
        consequence: "Recovers async jobs; synchronous checkout writes still need manual refund.",
        outcome: "~2h manual ops",
        risk: "high",
      },
    ],
  },
  {
    id: "read-only",
    label: "Hold cluster in read-only mode",
    consequence: "Preserves both replicas intact while on-call inspects primary disk.",
    outcome: "Writes blocked until cleared",
    risk: "medium",
  },
];

const LABELS = {
  stuckBadge: "Agent blocked · Decision needed",
  agentPick: "Agent pick",
  riskHigh: "High risk",
  riskMedium: "Moderate risk",
  riskLow: "Low risk",
  expandBranch: "Expand consequences",
  collapseBranch: "Collapse consequences",
  selectedPathLabel: "Selected path",
  choosePath: "Choose this path",
  sendCustom: "Use custom path",
  customPlaceholder: "Or write your own recovery path…",
  customInputLabel: "Custom recovery path",
  decidedPathStatus: "Path chosen",
  decidedCustomStatus: "Custom path chosen",
  changeAction: "Change",
  treeAriaLabel: "Recovery decision tree",
};

export default function DecisionTreeDemo() {
  const [selectedId, setSelectedId] = createSignal<string | null>("drain-verify");
  const [customText, setCustomText] = createSignal("");
  const [decision, setDecision] = createSignal<DecisionTreeDecision | null>(null);

  return (
    <div class="w-full min-w-0 mx-auto max-w-2xl p-4 text-foreground">
      <DecisionTree
        title="Primary Postgres stopped responding; replicas diverged by 14s"
        context="Automatic failover halted because promoting either replica has trade-offs between downtime and commit loss."
        nodes={TREE_NODES}
        selectedId={selectedId()}
        customText={customText()}
        decision={decision()}
        labels={LABELS}
        onSelectNode={(nodeId) => setSelectedId(nodeId)}
        onCustomChange={setCustomText}
        onChoosePath={(pathIds) => setDecision({ type: "path", pathIds })}
        onSubmitCustom={(text) => setDecision({ type: "custom", text })}
        onReset={() => setDecision(null)}
      />
    </div>
  );
}
