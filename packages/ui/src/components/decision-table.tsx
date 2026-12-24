import { cn } from "../lib/utils";
import { Button } from "./button";
import { createMemo, createSignal, For, onCleanup, Show } from "solid-js";
import type { JSX } from "@solidjs/web";

export type DecisionTableHitPolicy = "U" | "F" | "P" | "A" | "C";
export type DecisionTableRowState = "match" | "miss" | "checking" | "pending" | "skipped";

export interface DecisionTableColumn {
  key: string;
  label: string;
  unit?: string;
}

export interface DecisionTableInputValue {
  key: string;
  label: string;
  value: string;
  unit?: string;
}

export interface DecisionTableCell {
  expression: string;
  matched: boolean;
}

export interface DecisionTableRule {
  id: string;
  conditions: Record<string, DecisionTableCell>;
  outputs: Record<string, string>;
  annotation?: string;
}

export interface DecisionTableLabels {
  requestHeading: string;
  ruleColumn: string;
  inputsGroup: string;
  outputsGroup: string;
  statusColumn: string;
  stepAction: string;
  runAction: string;
  stopAction: string;
  resetAction: string;
  statusMatch: string;
  statusMiss: string;
  statusChecking: string;
  statusPending: string;
  statusSkipped: string;
  matchedOutputsHeading: string;
  noMatchMessage: string;
  checkedProgress: string;
}

export interface DecisionTableProps {
  /** Classes for the root element. */
  class?: string;
  title: string;
  hitPolicy: DecisionTableHitPolicy;
  hitPolicyLabel: string;
  request: DecisionTableInputValue[];
  inputColumns: DecisionTableColumn[];
  outputColumns: DecisionTableColumn[];
  rules: DecisionTableRule[];
  checkedCount?: number;
  selectedRuleId?: string | null;
  stepIntervalMs?: number;
  labels: DecisionTableLabels;
  onCheckedCountChange?: (count: number) => void;
  onSelectRule?: (ruleId: string) => void;
}

export function DecisionTable(props: DecisionTableProps): JSX.Element {
  const [running, setRunning] = createSignal(false);
  let timer: ReturnType<typeof setTimeout> | undefined;

  const stopTimer = () => {
    if (timer !== undefined) {
      clearTimeout(timer);
      timer = undefined;
    }
    setRunning(false);
  };
  onCleanup(() => clearTimeout(timer));

  const isSingleHit = createMemo(() => props.hitPolicy !== "C");
  const limit = createMemo(() =>
    Math.max(0, Math.min(props.checkedCount ?? props.rules.length, props.rules.length)),
  );

  const evaluation = createMemo(() => {
    let firstMatchIdx = -1;
    const rows = props.rules.map((rule, idx) => {
      const ruleMatches = props.inputColumns.every(
        (col) => rule.conditions[col.key]?.matched === true,
      );
      let state: DecisionTableRowState;
      if (isSingleHit() && firstMatchIdx !== -1) {
        state = "skipped";
      } else if (idx < limit()) {
        state = ruleMatches ? "match" : "miss";
        if (ruleMatches && firstMatchIdx === -1) firstMatchIdx = idx;
      } else if (running() && idx === limit()) {
        state = "checking";
      } else {
        state = "pending";
      }
      return { rule, state };
    });
    const matched = rows.filter((r) => r.state === "match");
    const done = (isSingleHit() && firstMatchIdx !== -1) || limit() >= props.rules.length;
    return { rows, matched, done };
  });

  const inspectedRule = createMemo(() => {
    const sel = props.rules.find((r) => r.id === props.selectedRuleId);
    return sel ?? evaluation().matched[0]?.rule ?? null;
  });

  const scheduleNext = (current: number) => {
    timer = setTimeout(() => {
      const next = current + 1;
      props.onCheckedCountChange?.(next);
      const justRule = props.rules[current];
      const matchedJustNow = justRule
        ? props.inputColumns.every((c) => justRule.conditions[c.key]?.matched === true)
        : false;
      if ((isSingleHit() && matchedJustNow) || next >= props.rules.length) {
        stopTimer();
        return;
      }
      scheduleNext(next);
    }, props.stepIntervalMs ?? 420);
  };

  const handleRunToggle = () => {
    if (running()) {
      stopTimer();
      return;
    }
    const start = evaluation().done ? 0 : limit();
    if (start === 0) props.onCheckedCountChange?.(0);
    setRunning(true);
    scheduleNext(start);
  };

  const handleStep = () => {
    stopTimer();
    props.onCheckedCountChange?.(evaluation().done ? 1 : Math.min(limit() + 1, props.rules.length));
  };

  const stateBadge = (state: DecisionTableRowState) => {
    if (state === "match")
      return { text: `✓ ${props.labels.statusMatch}`, cls: "text-foreground font-medium" };
    if (state === "miss")
      return { text: `× ${props.labels.statusMiss}`, cls: "text-destructive-text" };
    if (state === "checking")
      return { text: `→ ${props.labels.statusChecking}`, cls: "text-foreground font-medium" };
    if (state === "skipped")
      return { text: `— ${props.labels.statusSkipped}`, cls: "text-muted-foreground" };
    return { text: `· ${props.labels.statusPending}`, cls: "text-muted-foreground" };
  };

  return (
    <section
      data-slot="decision-table"
      data-visualization=""
      aria-label={props.title}
      class={cn(
        "w-full space-y-2.5 rounded-xl border border-border/60 bg-card shadow-sm p-3.5 text-foreground",
        props.class,
      )}
    >
      <div class="flex flex-wrap items-center justify-between gap-2">
        <div class="flex min-w-0 flex-wrap items-center gap-2">
          <span class="rounded-lg bg-primary px-2 py-0.5 font-mono text-ui-sm font-medium text-primary-foreground">
            {props.hitPolicy}
          </span>
          <h3 class="text-ui font-medium text-foreground break-words">{props.title}</h3>
          <span class="text-ui-sm text-muted-foreground">{props.hitPolicyLabel}</span>
        </div>
        <Show when={props.onCheckedCountChange}>
          <div class="flex flex-wrap items-center gap-1.5">
            <span class="text-ui-sm tabular-nums text-muted-foreground">
              {props.labels.checkedProgress} {limit()}/{props.rules.length}
            </span>
            <Button size="sm" variant="default" type="button" onClick={handleRunToggle}>
              {running() ? props.labels.stopAction : props.labels.runAction}
            </Button>
            <Button size="sm" variant="outline" type="button" onClick={handleStep}>
              {props.labels.stepAction}
            </Button>
            <Button
              size="sm"
              variant="outline"
              type="button"
              onClick={() => {
                stopTimer();
                props.onCheckedCountChange?.(0);
              }}
            >
              {props.labels.resetAction}
            </Button>
          </div>
        </Show>
      </div>

      <div class="rounded-lg border border-border bg-muted p-2.5">
        <p class="mb-1.5 text-ui-sm font-medium text-muted-foreground">
          {props.labels.requestHeading}
        </p>
        <dl class="grid grid-cols-2 gap-x-4 gap-y-1.5 sm:grid-cols-4">
          <For each={props.request}>
            {(item) => (
              <div class="min-w-0">
                <dt class="text-ui-sm text-muted-foreground truncate">{item.label}</dt>
                <dd class="text-ui font-medium tabular-nums text-foreground break-words">
                  {item.value}
                  <Show when={item.unit}>
                    {" "}
                    <span class="text-ui-sm text-muted-foreground">{item.unit}</span>
                  </Show>
                </dd>
              </div>
            )}
          </For>
        </dl>
      </div>

      <div class="overflow-x-auto rounded-lg border border-border">
        <table class="w-full border-collapse text-left text-ui-sm">
          <thead>
            <tr class="border-b border-border bg-muted text-muted-foreground">
              <th rowspan="2" class="px-2.5 py-1.5 font-medium tabular-nums">
                {props.labels.ruleColumn}
              </th>
              <th
                colspan={props.inputColumns.length}
                class="border-l border-border px-2.5 py-1 font-medium"
              >
                {props.labels.inputsGroup}
              </th>
              <th
                colspan={props.outputColumns.length}
                class="border-l border-border px-2.5 py-1 font-medium"
              >
                {props.labels.outputsGroup}
              </th>
              <th rowspan="2" class="border-l border-border px-2.5 py-1.5 font-medium">
                {props.labels.statusColumn}
              </th>
            </tr>
            <tr class="border-b border-border bg-muted text-foreground">
              <For each={props.inputColumns}>
                {(col) => (
                  <th class="border-l border-border px-2.5 py-1 font-medium whitespace-nowrap">
                    {col.label}
                    {col.unit ? ` (${col.unit})` : ""}
                  </th>
                )}
              </For>
              <For each={props.outputColumns}>
                {(col) => (
                  <th class="border-l border-border px-2.5 py-1 font-medium whitespace-nowrap">
                    {col.label}
                    {col.unit ? ` (${col.unit})` : ""}
                  </th>
                )}
              </For>
            </tr>
          </thead>
          <tbody>
            <For each={evaluation().rows}>
              {(entry, index) => {
                const evaluated = () => entry.state === "match" || entry.state === "miss";
                const isMatch = () => entry.state === "match";
                const isSelected = () => props.selectedRuleId === entry.rule.id;
                const badge = () => stateBadge(entry.state);
                return (
                  <tr
                    tabindex="0"
                    aria-selected={isSelected() ? "true" : "false"}
                    onClick={() => props.onSelectRule?.(entry.rule.id)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        props.onSelectRule?.(entry.rule.id);
                      }
                    }}
                    class={`border-b border-border last:border-b-0 outline-none focus-key:underline transition-colors motion-reduce:transition-none cursor-pointer ${
                      isMatch() || entry.state === "checking" ? "bg-muted" : "bg-card"
                    } ${entry.state === "pending" || entry.state === "skipped" ? "text-muted-foreground" : ""}`}
                  >
                    <td class="px-2.5 py-2 font-mono tabular-nums text-muted-foreground">
                      {index() + 1}
                    </td>
                    <For each={props.inputColumns}>
                      {(col) => {
                        const cell = () => entry.rule.conditions[col.key];
                        return (
                          <td class="border-l border-border px-2.5 py-2 whitespace-nowrap font-mono tabular-nums">
                            <span
                              class={
                                entry.state === "pending" || entry.state === "skipped"
                                  ? "mr-1.5"
                                  : "mr-1.5 text-foreground"
                              }
                            >
                              {cell()?.expression ?? "—"}
                            </span>
                            <Show when={evaluated()}>
                              <span
                                class={
                                  cell()?.matched ? "text-foreground" : "text-destructive-text"
                                }
                              >
                                {cell()?.matched ? "✓" : "×"}
                              </span>
                            </Show>
                          </td>
                        );
                      }}
                    </For>
                    <For each={props.outputColumns}>
                      {(col) => (
                        <td class="border-l border-border px-2.5 py-2 whitespace-nowrap">
                          <span
                            class={
                              isMatch()
                                ? "rounded-lg bg-primary px-2 py-0.5 font-medium text-primary-foreground"
                                : "text-muted-foreground"
                            }
                          >
                            {entry.rule.outputs[col.key] ?? "—"}
                          </span>
                        </td>
                      )}
                    </For>
                    <td
                      class={`border-l border-border px-2.5 py-2 whitespace-nowrap ${badge().cls}`}
                    >
                      {badge().text}
                    </td>
                  </tr>
                );
              }}
            </For>
          </tbody>
        </table>
      </div>

      <div class="rounded-lg border border-border bg-muted px-3 py-2">
        <Show
          when={evaluation().matched.length > 0}
          fallback={
            <p
              class={`text-ui-sm ${evaluation().done ? "font-medium text-destructive-text" : "text-muted-foreground"}`}
            >
              {evaluation().done
                ? props.labels.noMatchMessage
                : `${props.labels.checkedProgress} ${limit()}/${props.rules.length}`}
            </p>
          }
        >
          <div class="space-y-1.5">
            <p class="text-ui-sm font-medium text-foreground">
              ✓ {props.labels.matchedOutputsHeading}
            </p>
            <div class="flex flex-wrap gap-2">
              <For each={evaluation().matched}>
                {(m) => (
                  <div class="flex flex-wrap items-center gap-2 rounded-lg border border-border bg-card px-2.5 py-1 text-ui-sm">
                    <For each={props.outputColumns}>
                      {(col) => (
                        <span>
                          <span class="text-muted-foreground">{col.label}: </span>
                          <span class="font-medium text-foreground">
                            {m.rule.outputs[col.key] ?? "—"}
                          </span>
                        </span>
                      )}
                    </For>
                  </div>
                )}
              </For>
            </div>
            <Show when={inspectedRule()?.annotation}>
              <p class="text-ui-sm text-muted-foreground break-words">
                {inspectedRule()?.annotation}
              </p>
            </Show>
          </div>
        </Show>
      </div>
    </section>
  );
}
