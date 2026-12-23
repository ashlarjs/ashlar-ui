import { createSignal } from "solid-js";
import type { JSX } from "@solidjs/web";
import {
  FeedbackMemory,
  type FeedbackCorrection,
  type FeedbackFilter,
  type LearnedRule,
} from "@ashlar-ui/ui/components/feedback-memory";

const INITIAL_RULES: LearnedRule[] = [
  {
    id: "r1",
    statement: "Keep release notes in plain verbs and omit marketing adjectives.",
    scope: "Release notes",
    status: "pending",
    createdAt: "Today",
  },
  {
    id: "r2",
    statement: "Show HKD and USD figures side by side with two decimal places.",
    scope: "Finance",
    status: "kept",
    createdAt: "Dec 12",
    appliedCount: 14,
  },
  {
    id: "r3",
    statement: "Prefer SolidJS native control flow (<Show>, <For>) over ternary chains.",
    scope: "Code",
    status: "kept",
    createdAt: "Dec 08",
    appliedCount: 9,
  },
];

const INITIAL_FEEDBACK: FeedbackCorrection[] = [
  {
    id: "f1",
    ruleId: "r1",
    quote: 'Cut "revolutionary" and "seamless" — just state what changed.',
    context: "v2.4 changelog",
    timestamp: "14:05",
  },
  {
    id: "f2",
    ruleId: "r1",
    quote: "Start each bullet with a concrete verb like Fixed or Added.",
    context: "v2.4 changelog",
    timestamp: "14:12",
  },
  {
    id: "f3",
    ruleId: "r2",
    quote: "Always display both HKD and USD so regional ops can scan fast.",
    context: "Monthly estimate",
    timestamp: "Dec 10",
  },
  {
    id: "f4",
    ruleId: "r2",
    quote: "Keep two decimals even on whole-dollar amounts for column alignment.",
    context: "Invoice review",
    timestamp: "Dec 12",
  },
  {
    id: "f5",
    ruleId: "r2",
    quote: "Put currency codes next to every subtotal.",
    context: "Budget draft",
    timestamp: "Dec 15",
  },
  {
    id: "f6",
    ruleId: "r3",
    quote: "Use <Show> and <For> instead of nested ternaries in templates.",
    context: "UI review",
    timestamp: "Dec 08",
  },
];

export default function FeedbackMemoryDemo(): JSX.Element {
  const [rules, setRules] = createSignal<LearnedRule[]>(INITIAL_RULES);
  const [feedback, setFeedback] = createSignal<FeedbackCorrection[]>(INITIAL_FEEDBACK);
  const [filter, setFilter] = createSignal<FeedbackFilter>("all");

  const handleKeep = (ruleId: string) => {
    setRules((prev) =>
      prev.map((rule) =>
        rule.id === ruleId
          ? { ...rule, status: "kept", appliedCount: rule.appliedCount ?? 0 }
          : rule,
      ),
    );
  };

  const handleForget = (ruleId: string) => {
    setRules((prev) => prev.filter((rule) => rule.id !== ruleId));
    setFeedback((prev) => prev.filter((fb) => fb.ruleId !== ruleId));
  };

  return (
    <div class="w-full min-w-0 mx-auto max-w-xl p-4">
      <FeedbackMemory
        rules={rules()}
        feedback={feedback()}
        filter={filter()}
        onFilterChange={setFilter}
        onKeepRule={handleKeep}
        onForgetRule={handleForget}
        labels={{
          title: "Feedback memory",
          subtitle: "Every correction joins the rule it shaped; new rules wait for approval",
          filterAll: "All",
          filterPending: "Waiting",
          filterKept: "Kept",
          correctionsMetric: "corrections",
          pendingMetric: "waiting",
          keptMetric: "kept",
          pendingHeading: "New rules waiting for you",
          keptHeading: "Kept rules",
          fromCorrections: "Joined corrections",
          becameRule: "Became rule",
          keepAction: "Keep",
          forgetAction: "Forget",
          keptBadge: "Kept",
          appliedSuffix: "uses",
          showSources: "corrections",
          hideSources: "Hide corrections",
          emptyState: "All caught up — no rules in this view.",
        }}
      />
    </div>
  );
}
