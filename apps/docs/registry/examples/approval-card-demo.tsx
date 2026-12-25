import { createSignal } from "solid-js";
import { ApprovalCard } from "@ashlar-ui/ui/components/approval-card";
import type { ApprovalCardLabels, ApprovalStatus } from "@ashlar-ui/ui/components/approval-card";

const labels: ApprovalCardLabels = {
  approve: "Approve",
  deny: "Deny",
  approveShortcut: "A",
  denyShortcut: "D",
  risk: { low: "Low risk", medium: "Medium risk", high: "High risk" },
  status: { approved: "Approved", denied: "Denied", "timed-out": "Timed out" },
  paused: "Paused",
  pause: "Pause countdown",
  resume: "Resume countdown",
  secondsSuffix: "s",
  showCode: "Show command",
  hideCode: "Hide command",
  undo: "Undo",
};

export default function ApprovalCardDemo() {
  const [firstStatus, setFirstStatus] = createSignal<ApprovalStatus>("pending");
  const [firstAt, setFirstAt] = createSignal<string | undefined>(undefined);
  const [secondStatus, setSecondStatus] = createSignal<ApprovalStatus>("pending");
  const [secondAt, setSecondAt] = createSignal<string | undefined>(undefined);

  const stamp = () =>
    new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" });

  const resolveFirst = (status: Exclude<ApprovalStatus, "pending">) => {
    setFirstStatus(status);
    setFirstAt(stamp());
  };

  const resolveSecond = (status: Exclude<ApprovalStatus, "pending">) => {
    setSecondStatus(status);
    setSecondAt(stamp());
  };

  return (
    <div class="w-full min-w-0 mx-auto max-w-xl space-y-3 p-4">
      <ApprovalCard
        id="act-db-migrate"
        agent="Release Agent"
        action="Run schema migration on staging-eu"
        summary="Adds a composite index on invoices(org_id, issued_at) with zero table locks. Hover or focus pauses the timer."
        risk="high"
        status={firstStatus()}
        resolvedAt={firstAt()}
        timeoutSeconds={18}
        timeoutOutcome="timed-out"
        globalShortcuts
        preview={[
          { label: "Target", value: "postgres://staging-eu/billing", mono: true },
          { label: "Estimated lock", value: "0 ms (CONCURRENTLY)" },
          { label: "Affected rows", value: "1,420,880" },
        ]}
        codePreview={
          "CREATE INDEX CONCURRENTLY idx_invoices_org_issued\n  ON public.invoices (org_id, issued_at DESC);"
        }
        labels={labels}
        onApprove={() => resolveFirst("approved")}
        onDeny={() => resolveFirst("denied")}
        onTimeout={() => resolveFirst("timed-out")}
        onUndo={() => {
          setFirstStatus("pending");
          setFirstAt(undefined);
        }}
      />
      <ApprovalCard
        id="act-pr-comment"
        agent="Review Agent"
        action="Post summary comment on PR #418"
        summary="Publishes 3 non-blocking accessibility notes to the pull request thread."
        risk="low"
        status={secondStatus()}
        resolvedAt={secondAt()}
        preview={[
          { label: "Repository", value: "draftree/studio-web", mono: true },
          { label: "Visibility", value: "Internal repository members" },
        ]}
        labels={labels}
        onApprove={() => resolveSecond("approved")}
        onDeny={() => resolveSecond("denied")}
        onUndo={() => {
          setSecondStatus("pending");
          setSecondAt(undefined);
        }}
      />
    </div>
  );
}
