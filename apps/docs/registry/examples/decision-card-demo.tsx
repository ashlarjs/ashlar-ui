import { Button } from "@ashlar-ui/ui/components/button";
import { Input } from "@ashlar-ui/ui/components/input";
import { createSignal } from "solid-js";
import {
  DecisionCard,
  type DecisionCardDecision,
  type DecisionCardOption,
} from "@ashlar-ui/ui/components/decision-card";

const OPTIONS: DecisionCardOption[] = [
  {
    id: "dry-run",
    label: "Run migration with dry-run diff first",
    description: "Validates locks and row counts against staging replica before writing.",
    previewLabel: "Command preview",
    preview:
      'psql "$STAGING_DB" -v ON_ERROR_STOP=1 --single-transaction -f 0042_add_tenant_idx.sql --dry-run',
    recommended: true,
    risk: "low",
  },
  {
    id: "apply-now",
    label: "Apply index concurrently on production",
    description: "Creates the composite index online without blocking reads.",
    previewLabel: "SQL preview",
    preview:
      "CREATE INDEX CONCURRENTLY idx_events_tenant_created ON events (tenant_id, created_at DESC);",
    risk: "medium",
  },
  {
    id: "drop-rebuild",
    label: "Drop legacy index and rebuild full table",
    description: "Reclaims 18 GB immediately but acquires an exclusive write lock (~45s).",
    previewLabel: "SQL preview",
    preview: "DROP INDEX idx_events_legacy;\nREINDEX TABLE events;",
    risk: "high",
  },
];

const LABELS = {
  approve: "Approve",
  decline: "Decline",
  sendCustom: "Send reply",
  customPlaceholder: "Tell the agent what to do instead…",
  customRowLabel: "Custom instruction",
  previewShow: "Show preview",
  previewHide: "Hide preview",
  recommended: "Recommended",
  riskHigh: "High risk",
  riskMedium: "Moderate",
  approvedStatus: "Approved",
  declinedStatus: "Declined",
  customStatus: "Custom reply",
  changeAction: "Change",
  optionsAriaLabel: "Agent decision options",
};

export default function DecisionCardDemo() {
  const [selectedId, setSelectedId] = createSignal<string | null>("dry-run");
  const [customText, setCustomText] = createSignal("");
  const [decision, setDecision] = createSignal<DecisionCardDecision | null>(null);
  const [composerDraft, setComposerDraft] = createSignal("");

  return (
    <div class="w-full min-w-0 mx-auto flex max-w-xl flex-col gap-2.5 p-4 text-foreground">
      <DecisionCard
        kicker="Database Agent · Action 2 of 3"
        question="How should I apply the events index change?"
        context="Query latency on /api/events spiked to 1.4s p95 after yesterday's backfill."
        options={OPTIONS}
        selectedId={selectedId()}
        customText={customText()}
        decision={decision()}
        labels={LABELS}
        onSelect={(id) => setSelectedId(id)}
        onCustomChange={(text) => setCustomText(text)}
        onApprove={(optionId) => setDecision({ status: "approved", optionId })}
        onDecline={() => setDecision({ status: "declined" })}
        onSubmitCustom={(text) => setDecision({ status: "custom", text })}
        onReset={() => setDecision(null)}
      />

      <div class="flex items-center gap-2 rounded-lg border border-border bg-card px-3 py-2">
        <Input
          size="sm"
          type="text"
          value={composerDraft()}
          onInput={(e) => setComposerDraft(e.currentTarget.value)}
          placeholder="Message agent…"
          aria-label="Chat composer"
          class="w-full min-w-0"
        />
        <Button
          size="sm"
          variant="default"
          type="button"
          onClick={() => setComposerDraft("")}
          disabled={composerDraft().trim().length === 0}
          class="shrink-0"
        >
          Send
        </Button>
      </div>
    </div>
  );
}
