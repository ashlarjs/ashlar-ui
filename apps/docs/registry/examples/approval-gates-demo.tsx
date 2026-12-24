import { Button } from "@ashlar-ui/ui/components/button";
import { createSignal } from "solid-js";
import { ApprovalGates } from "@ashlar-ui/ui/components/approval-gates";
import type {
  ApprovalGateItem,
  ApprovalGatesLabels,
  GateChangePayload,
} from "@ashlar-ui/ui/components/approval-gates";

const initialGates = (): ApprovalGateItem[] => [
  {
    id: "gate-1",
    tool: "edit_file",
    title: "Extend session TTL for trusted devices",
    reason: "Reduces re-authentication prompts during multi-hour Studio sessions.",
    risk: "medium",
    status: "pending",
    kind: "diff",
    filePath: "src/auth/session.ts",
    diff: [
      { type: "context", oldLine: 14, newLine: 14, text: "export const SESSION_POLICY = {" },
      { type: "remove", oldLine: 15, text: "  trustedTtlSeconds: 60 * 60 * 4," },
      { type: "add", newLine: 15, text: "  trustedTtlSeconds: 60 * 60 * 12," },
      { type: "add", newLine: 16, text: "  rotateOnRefresh: true," },
      { type: "context", oldLine: 16, newLine: 17, text: "};" },
    ],
  },
  {
    id: "gate-2",
    tool: "deploy_release",
    title: "Promote build v2.14.3 to canary pool",
    reason: "Routes 5% of staging traffic to verify the session change before full rollout.",
    risk: "high",
    status: "pending",
    kind: "args",
    args: [
      { key: "environment", value: "staging-canary", editable: false },
      { key: "traffic_percent", value: "5", editable: true },
      { key: "version", value: "v2.14.3", editable: true },
      { key: "auto_rollback", value: "true", editable: true },
    ],
  },
  {
    id: "gate-3",
    tool: "notify_channel",
    title: "Post canary rollout note to #ops-releases",
    reason: "Keeps on-call engineers informed with version and rollback parameters.",
    risk: "low",
    status: "pending",
    kind: "args",
    args: [
      { key: "channel", value: "#ops-releases", editable: true },
      { key: "message", value: "Canary v2.14.3 active at 5% traffic.", editable: true },
    ],
  },
];

const labels: ApprovalGatesLabels = {
  queueCount: (pending, total) => `${pending} of ${total} pending`,
  nextUp: "Next in stack",
  approve: "Approve",
  reject: "Reject",
  change: "Change",
  applyChange: "Save & Approve",
  cancelChange: "Cancel",
  editLabel: "Modify before approving",
  allDecided: "All run approvals resolved",
  risk: { low: "Low risk", medium: "Medium risk", high: "High risk" },
  status: { approved: "Approved", changed: "Changed", rejected: "Rejected" },
};

export default function ApprovalGatesDemo() {
  const [items, setItems] = createSignal<ApprovalGateItem[]>(initialGates());

  const setStatus = (id: string, status: "approved" | "rejected") => {
    setItems((list) => list.map((it) => (it.id === id ? { ...it, status } : it)));
  };

  const applyChange = (id: string, payload: GateChangePayload) => {
    setItems((list) =>
      list.map((it) => {
        if (it.id !== id) return it;
        const nextArgs =
          payload.args && it.args
            ? it.args.map((a) => ({ ...a, value: payload.args?.[a.key] ?? a.value }))
            : it.args;
        const nextDiff =
          payload.diffText !== undefined
            ? payload.diffText
                .split("\n")
                .map((text, idx) => ({ type: "add" as const, newLine: idx + 1, text }))
            : it.diff;
        return { ...it, args: nextArgs, diff: nextDiff, status: "changed" };
      }),
    );
  };

  return (
    <div class="w-full min-w-0 mx-auto max-w-xl space-y-3 p-4">
      <ApprovalGates
        runLabel="Deploy Run #904"
        items={items()}
        labels={labels}
        onApprove={(id) => setStatus(id, "approved")}
        onReject={(id) => setStatus(id, "rejected")}
        onChange={applyChange}
      />
      <div class="flex justify-end">
        <Button size="sm" variant="outline" type="button" onClick={() => setItems(initialGates())}>
          Reset stack
        </Button>
      </div>
    </div>
  );
}
