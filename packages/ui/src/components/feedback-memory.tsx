import { cn } from "../lib/utils";
import { SegmentedControl } from "./segmented-control";
import { Button } from "./button";
import { createSignal, createMemo, Show, For } from "solid-js";
import type { JSX } from "@solidjs/web";

export type RuleStatus = "pending" | "kept";
export type FeedbackFilter = "all" | "pending" | "kept";

export interface FeedbackCorrection {
  id: string;
  ruleId: string;
  quote: string;
  context?: string;
  timestamp: string;
}

export interface LearnedRule {
  id: string;
  statement: string;
  scope?: string;
  status: RuleStatus;
  createdAt: string;
  appliedCount?: number;
}

export interface FeedbackMemoryLabels {
  title: string;
  subtitle: string;
  filterAll: string;
  filterPending: string;
  filterKept: string;
  correctionsMetric: string;
  pendingMetric: string;
  keptMetric: string;
  pendingHeading: string;
  keptHeading: string;
  fromCorrections: string;
  becameRule: string;
  keepAction: string;
  forgetAction: string;
  keptBadge: string;
  appliedSuffix: string;
  showSources: string;
  hideSources: string;
  emptyState: string;
}

export interface FeedbackMemoryProps {
  rules: LearnedRule[];
  feedback: FeedbackCorrection[];
  filter?: FeedbackFilter;
  labels?: Partial<FeedbackMemoryLabels>;
  class?: string;
  onFilterChange?: (filter: FeedbackFilter) => void;
  onKeepRule?: (ruleId: string) => void;
  onForgetRule?: (ruleId: string) => void;
}

const DEFAULT_LABELS: FeedbackMemoryLabels = {
  title: "Feedback to rules",
  subtitle: "Corrections join the rule they shaped",
  filterAll: "All",
  filterPending: "Waiting",
  filterKept: "Kept",
  correctionsMetric: "corrections",
  pendingMetric: "waiting",
  keptMetric: "kept",
  pendingHeading: "Waiting for your decision",
  keptHeading: "Rules the agent keeps",
  fromCorrections: "From your feedback",
  becameRule: "Proposed rule",
  keepAction: "Keep rule",
  forgetAction: "Forget",
  keptBadge: "Kept",
  appliedSuffix: "applied",
  showSources: "feedback",
  hideSources: "Hide feedback",
  emptyState: "No learned rules yet.",
};

export function FeedbackMemory(props: FeedbackMemoryProps): JSX.Element {
  const [localFilter, setLocalFilter] = createSignal<FeedbackFilter>("all");
  const [expanded, setExpanded] = createSignal<Record<string, boolean>>({});

  const t = createMemo(() => ({ ...DEFAULT_LABELS, ...props.labels }));
  const activeFilter = createMemo(() => props.filter ?? localFilter());

  const feedbackByRule = createMemo(() => {
    const map = new Map<string, FeedbackCorrection[]>();
    for (const item of props.feedback) {
      const list = map.get(item.ruleId);
      if (list) list.push(item);
      else map.set(item.ruleId, [item]);
    }
    return map;
  });

  const stats = createMemo(() => {
    const pending = props.rules.filter((r) => r.status === "pending");
    const kept = props.rules.filter((r) => r.status === "kept");
    let maxEvidence = 1;
    let linkedFeedback = 0;
    for (const r of props.rules) {
      const count = feedbackByRule().get(r.id)?.length ?? 0;
      linkedFeedback += count;
      if (count > maxEvidence) maxEvidence = count;
    }
    const totalRules = Math.max(1, props.rules.length);
    return {
      pending,
      kept,
      linkedFeedback,
      maxEvidence,
      keptPct: Math.round((kept.length / totalRules) * 100),
      pendingPct: Math.round((pending.length / totalRules) * 100),
    };
  });

  const visiblePending = createMemo(() => (activeFilter() === "kept" ? [] : stats().pending));
  const visibleKept = createMemo(() => (activeFilter() === "pending" ? [] : stats().kept));

  const setFilter = (next: FeedbackFilter) => {
    if (props.filter === undefined) setLocalFilter(next);
    props.onFilterChange?.(next);
  };

  const toggleExpanded = (ruleId: string) => {
    setExpanded((prev) => ({ ...prev, [ruleId]: !prev[ruleId] }));
  };

  const tabs = createMemo((): Array<{ id: FeedbackFilter; label: string; count: number }> => [
    { id: "all", label: t().filterAll, count: props.rules.length },
    { id: "pending", label: t().filterPending, count: stats().pending.length },
    { id: "kept", label: t().filterKept, count: stats().kept.length },
  ]);

  return (
    <section
      data-slot="feedback-memory"
      data-visualization=""
      class={cn(
        "flex flex-col gap-3 rounded-xl border border-border/60 bg-card shadow-sm p-3 text-foreground",
        props.class,
      )}
    >
      <header class="flex flex-wrap items-start justify-between gap-2">
        <div class="min-w-0">
          <h2 class="text-ui font-semibold text-foreground">{t().title}</h2>
          <p class="text-ui-sm text-muted-foreground">{t().subtitle}</p>
        </div>
        <SegmentedControl
          size="sm"
          pill={false}
          ariaLabel={t().title}
          value={activeFilter()}
          options={tabs().map((tab) => ({ value: tab.id, label: `${tab.label} ${tab.count}` }))}
          onChange={(v) => setFilter(v)}
        />
      </header>
      <div class="flex flex-col gap-1.5 rounded-lg bg-muted p-2.5">
        <div class="flex flex-wrap items-center justify-between gap-2 text-ui-sm tabular-nums">
          <span class="text-foreground font-medium">
            {stats().linkedFeedback} {t().correctionsMetric} → {props.rules.length}
          </span>
          <div class="flex items-center gap-3 text-muted-foreground">
            <span>
              <strong class="text-foreground">{stats().pending.length}</strong> {t().pendingMetric}
            </span>
            <span>
              <strong class="text-success-text">{stats().kept.length}</strong> {t().keptMetric}
            </span>
          </div>
        </div>
        <div
          class="flex h-2 w-full overflow-hidden rounded-lg border border-border bg-card"
          aria-hidden="true"
        >
          <div class="bg-primary transition-all" style={{ width: `${stats().keptPct}%` }} />
          <div class="bg-muted transition-all" style={{ width: `${stats().pendingPct}%` }} />
        </div>
      </div>
      <Show when={visiblePending().length > 0}>
        <div class="flex flex-col gap-2">
          <h3 class="text-ui-sm font-semibold text-muted-foreground">{t().pendingHeading}</h3>
          <For each={visiblePending()}>
            {(rule, index) => {
              const sources = () => feedbackByRule().get(rule.id) ?? [];
              return (
                <article
                  data-index={index()}
                  class="flex flex-col gap-2 rounded-lg border border-border bg-muted p-2.5"
                >
                  <div class="flex flex-col gap-1">
                    <span class="text-ui-sm text-muted-foreground">
                      {t().fromCorrections} ({sources().length})
                    </span>
                    <For each={sources()}>
                      {(fb, fbIndex) => (
                        <div
                          data-index={fbIndex()}
                          class="flex flex-wrap items-baseline justify-between gap-2 rounded-lg bg-card px-2 py-1 text-ui-sm border border-border"
                        >
                          <span class="text-foreground">“{fb.quote}”</span>
                          <span class="tabular-nums text-muted-foreground shrink-0">
                            {fb.context ? `${fb.context} · ` : ""}
                            {fb.timestamp}
                          </span>
                        </div>
                      )}
                    </For>
                  </div>
                  <div class="flex items-start gap-2 pl-2 border-l-2 border-border">
                    <div class="flex-1 min-w-0">
                      <div class="flex flex-wrap items-center gap-1.5 text-ui-sm text-muted-foreground">
                        <span>↳ {t().becameRule}</span>
                        <Show when={rule.scope}>
                          <span class="rounded-lg bg-card px-1.5 py-0.5 border border-border">
                            {rule.scope}
                          </span>
                        </Show>
                      </div>
                      <p class="mt-0.5 text-ui font-medium text-foreground">{rule.statement}</p>
                    </div>
                    <div class="flex items-center gap-1.5 shrink-0">
                      <Button
                        size="sm"
                        variant="default"
                        type="button"
                        onClick={() => props.onKeepRule?.(rule.id)}
                      >
                        {t().keepAction}
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        type="button"
                        onClick={() => props.onForgetRule?.(rule.id)}
                        class="text-destructive-text"
                      >
                        {t().forgetAction}
                      </Button>
                    </div>
                  </div>
                </article>
              );
            }}
          </For>
        </div>
      </Show>
      <Show when={visibleKept().length > 0}>
        <div class="flex flex-col gap-2">
          <h3 class="text-ui-sm font-semibold text-muted-foreground">{t().keptHeading}</h3>
          <For each={visibleKept()}>
            {(rule, index) => {
              const sources = () => feedbackByRule().get(rule.id) ?? [];
              const open = () => Boolean(expanded()[rule.id]);
              const widthPct = () =>
                Math.max(12, Math.round((sources().length / stats().maxEvidence) * 100));
              return (
                <article
                  data-index={index()}
                  class="flex flex-col gap-2 rounded-lg border border-border bg-card p-2.5"
                >
                  <div class="flex flex-wrap items-start justify-between gap-2">
                    <div class="min-w-0 flex-1">
                      <p class="text-ui font-medium text-foreground">{rule.statement}</p>
                      <div class="mt-1 flex flex-wrap items-center gap-2 text-ui-sm text-muted-foreground">
                        <span class="font-medium text-foreground">✓ {t().keptBadge}</span>
                        <Show when={rule.scope}>
                          <span class="rounded-lg bg-muted px-1.5 py-0.5">{rule.scope}</span>
                        </Show>
                        <Show when={rule.appliedCount !== undefined}>
                          <span class="tabular-nums">
                            {rule.appliedCount} {t().appliedSuffix}
                          </span>
                        </Show>
                      </div>
                    </div>
                    <Button
                      size="sm"
                      variant="ghost"
                      type="button"
                      onClick={() => props.onForgetRule?.(rule.id)}
                      class="shrink-0 text-destructive-text"
                    >
                      {t().forgetAction}
                    </Button>
                  </div>
                  <div class="flex items-center gap-2">
                    <div
                      class="h-1.5 flex-1 overflow-hidden rounded-lg bg-muted"
                      aria-hidden="true"
                    >
                      <div class="h-full bg-primary" style={{ width: `${widthPct()}%` }} />
                    </div>
                    <Button
                      size="sm"
                      variant="ghost"
                      type="button"
                      aria-expanded={open() ? "true" : "false"}
                      onClick={() => toggleExpanded(rule.id)}
                      class="shrink-0 tabular-nums"
                    >
                      {open() ? t().hideSources : `${sources().length} ${t().showSources}`}
                    </Button>
                  </div>
                  <Show when={open() && sources().length > 0}>
                    <ul class="flex flex-col gap-1 border-l-2 border-border pl-2.5">
                      <For each={sources()}>
                        {(fb, fbIndex) => (
                          <li
                            data-index={fbIndex()}
                            class="flex flex-wrap items-baseline justify-between gap-2 text-ui-sm"
                          >
                            <span class="text-foreground">“{fb.quote}”</span>
                            <span class="tabular-nums text-muted-foreground">
                              {fb.context ? `${fb.context} · ` : ""}
                              {fb.timestamp}
                            </span>
                          </li>
                        )}
                      </For>
                    </ul>
                  </Show>
                </article>
              );
            }}
          </For>
        </div>
      </Show>
      <Show when={visiblePending().length === 0 && visibleKept().length === 0}>
        <p class="py-6 text-center text-ui-sm text-muted-foreground">{t().emptyState}</p>
      </Show>
    </section>
  );
}
