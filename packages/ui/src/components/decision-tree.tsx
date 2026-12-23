import { Input } from "./input";
import { Button } from "./button";
import { createMemo, createSignal, For, Show } from "solid-js";
import type { JSX } from "@solidjs/web";

export type DecisionTreeRisk = "low" | "medium" | "high";

export interface DecisionTreeNode {
  id: string;
  label: string;
  consequence: string;
  outcome?: string;
  risk?: DecisionTreeRisk;
  recommended?: boolean;
  children?: DecisionTreeNode[];
}

export type DecisionTreeDecision =
  | { type: "path"; pathIds: string[] }
  | { type: "custom"; text: string };

export interface DecisionTreeLabels {
  stuckBadge: string;
  agentPick: string;
  riskHigh: string;
  riskMedium: string;
  riskLow: string;
  expandBranch: string;
  collapseBranch: string;
  selectedPathLabel: string;
  choosePath: string;
  sendCustom: string;
  customPlaceholder: string;
  customInputLabel: string;
  decidedPathStatus: string;
  decidedCustomStatus: string;
  changeAction: string;
  treeAriaLabel: string;
}

export interface DecisionTreeProps {
  title: string;
  context?: string;
  nodes: DecisionTreeNode[];
  selectedId?: string | null;
  customText?: string;
  decision?: DecisionTreeDecision | null;
  disabled?: boolean;
  labels: DecisionTreeLabels;
  onSelectNode: (nodeId: string, pathIds: string[]) => void;
  onCustomChange: (text: string) => void;
  onChoosePath: (pathIds: string[], leaf: DecisionTreeNode) => void;
  onSubmitCustom: (text: string) => void;
  onReset?: () => void;
}

function findNodePath(nodes: DecisionTreeNode[], targetId: string): DecisionTreeNode[] {
  for (const node of nodes) {
    if (node.id === targetId) return [node];
    if (node.children?.length) {
      const sub = findNodePath(node.children, targetId);
      if (sub.length > 0) return [node, ...sub];
    }
  }
  return [];
}

export function DecisionTree(props: DecisionTreeProps): JSX.Element {
  const [collapsed, setCollapsed] = createSignal<Record<string, boolean>>({});
  const [mode, setMode] = createSignal<"path" | "custom">("path");

  const selectedPath = createMemo(() =>
    props.selectedId ? findNodePath(props.nodes, props.selectedId) : [],
  );
  const selectedIds = createMemo(() => new Set(selectedPath().map((n) => n.id)));
  const selectedLeaf = createMemo(() => {
    const p = selectedPath();
    return p.length > 0 ? (p[p.length - 1] ?? null) : null;
  });
  const pathHasHighRisk = createMemo(() => selectedPath().some((n) => n.risk === "high"));
  const trimmedCustom = createMemo(() => (props.customText ?? "").trim());
  const isCustomSubmit = createMemo(() => mode() === "custom" && trimmedCustom().length > 0);
  const canSubmit = createMemo(
    () => !props.disabled && (isCustomSubmit() || selectedLeaf() !== null),
  );

  const decidedView = createMemo(() => {
    const d = props.decision;
    if (!d) return null;
    if (d.type === "custom") {
      return { status: props.labels.decidedCustomStatus, trail: [d.text] };
    }
    const leafId = d.pathIds[d.pathIds.length - 1] ?? "";
    const trail = findNodePath(props.nodes, leafId).map((n) => n.label);
    return { status: props.labels.decidedPathStatus, trail: trail.length > 0 ? trail : d.pathIds };
  });

  const toggleExpand = (id: string) => setCollapsed((prev) => ({ ...prev, [id]: !prev[id] }));

  const riskBadge = (risk?: DecisionTreeRisk) => {
    if (risk === "high")
      return { text: `▲ ${props.labels.riskHigh}`, cls: "text-destructive-text font-medium" };
    if (risk === "medium")
      return { text: `● ${props.labels.riskMedium}`, cls: "text-muted-foreground font-medium" };
    if (risk === "low") return { text: `✓ ${props.labels.riskLow}`, cls: "text-success-text" };
    return null;
  };

  const renderBranch = (
    nodes: DecisionTreeNode[],
    ancestors: string[],
    depth: number,
  ): JSX.Element => (
    <ul
      role={depth === 0 ? undefined : "group"}
      class={depth === 0 ? "space-y-1.5" : "mt-1.5 ml-3 space-y-1.5 border-l border-border pl-3"}
    >
      <For each={nodes}>
        {(node) => {
          const hasChildren = () => (node.children?.length ?? 0) > 0;
          const isOpen = () => !collapsed()[node.id];
          const isLeafSelected = () => mode() === "path" && props.selectedId === node.id;
          const isOnPath = () => mode() === "path" && selectedIds().has(node.id);
          const risk = () => riskBadge(node.risk);
          const nextAncestors = () => [...ancestors, node.id];
          return (
            <li
              role="treeitem"
              aria-selected={isLeafSelected() ? "true" : "false"}
              aria-expanded={hasChildren() ? (isOpen() ? "true" : "false") : undefined}
              class="relative"
            >
              <div class="flex items-start gap-1.5">
                <Show when={depth > 0}>
                  <span aria-hidden="true" class="mt-3.5 -ml-3 h-px w-2.5 shrink-0 bg-border" />
                </Show>
                <Show when={hasChildren()}>
                  <Button
                    size="sm"
                    variant="ghost"
                    type="button"
                    aria-label={isOpen() ? props.labels.collapseBranch : props.labels.expandBranch}
                    aria-expanded={isOpen() ? "true" : "false"}
                    onClick={() => toggleExpand(node.id)}
                    class="mt-1.5 w-6 shrink-0"
                  >
                    {isOpen() ? "▾" : "▸"}
                  </Button>
                </Show>
                <Button
                  size="sm"
                  variant="ghost"
                  type="button"
                  disabled={props.disabled}
                  onClick={() => {
                    setMode("path");
                    props.onSelectNode(node.id, nextAncestors());
                  }}
                  class={`flex h-auto min-w-0 flex-1 flex-col items-stretch whitespace-normal gap-0.5 rounded-lg border px-2.5 py-2 text-left outline-none focus-key:underline transition-colors motion-reduce:transition-none cursor-pointer disabled:opacity-50 ${
                    isLeafSelected()
                      ? "border-border bg-muted"
                      : isOnPath()
                        ? "border-border bg-card"
                        : "border-transparent bg-card hover:bg-muted"
                  }`}
                >
                  <span class="flex flex-wrap items-center gap-1.5">
                    <span
                      class={`text-ui-sm ${isLeafSelected() ? "text-foreground font-medium" : "text-muted-foreground"}`}
                    >
                      {isLeafSelected() ? "●" : isOnPath() ? "◉" : "○"}
                    </span>
                    <span class="text-ui font-medium text-foreground break-words">
                      {node.label}
                    </span>
                    <Show when={node.recommended}>
                      <span class="rounded-lg bg-primary px-1.5 py-0.5 text-ui-sm text-primary-foreground">
                        {props.labels.agentPick}
                      </span>
                    </Show>
                    <Show when={risk()}>
                      <span class={`text-ui-sm ${risk()?.cls ?? ""}`}>{risk()?.text}</span>
                    </Show>
                  </span>
                  <span class="text-ui-sm text-muted-foreground break-words">
                    {node.consequence}
                  </span>
                  <Show when={node.outcome}>
                    <span class="font-mono text-ui-sm tabular-nums text-foreground">
                      {node.outcome}
                    </span>
                  </Show>
                </Button>
              </div>
              <Show when={hasChildren() && isOpen()}>
                {renderBranch(node.children ?? [], nextAncestors(), depth + 1)}
              </Show>
            </li>
          );
        }}
      </For>
    </ul>
  );

  const submit = () => {
    if (props.disabled) return;
    if (isCustomSubmit()) {
      props.onSubmitCustom(trimmedCustom());
      return;
    }
    const leaf = selectedLeaf();
    if (leaf)
      props.onChoosePath(
        selectedPath().map((n) => n.id),
        leaf,
      );
  };

  return (
    <section
      data-visualization=""
      aria-label={props.title}
      class="w-full space-y-2.5 rounded-xl border border-border/60 bg-card shadow-sm p-3.5 text-foreground"
    >
      <div class="space-y-0.5">
        <span class="inline-block rounded-lg bg-muted px-2 py-0.5 text-ui-sm font-medium text-muted-foreground">
          {props.labels.stuckBadge}
        </span>
        <h3 class="text-ui font-medium text-foreground break-words">{props.title}</h3>
        <Show when={props.context}>
          <p class="text-ui-sm text-muted-foreground break-words">{props.context}</p>
        </Show>
      </div>

      <Show
        when={!decidedView()}
        fallback={
          <div class="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border bg-muted px-3 py-2">
            <div class="min-w-0 space-y-0.5">
              <p class="text-ui-sm font-medium text-success-text">✓ {decidedView()?.status}</p>
              <p class="text-ui text-foreground break-words">{decidedView()?.trail.join(" → ")}</p>
            </div>
            <Show when={props.onReset}>
              <Button
                size="sm"
                variant="ghost"
                type="button"
                onClick={() => props.onReset?.()}
                class="shrink-0"
              >
                {props.labels.changeAction}
              </Button>
            </Show>
          </div>
        }
      >
        <div
          role="tree"
          aria-label={props.labels.treeAriaLabel}
          class="rounded-lg border border-border p-2"
        >
          {renderBranch(props.nodes, [], 0)}
        </div>

        <Show when={mode() === "path" && selectedPath().length > 0}>
          <div class="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-muted px-3 py-2 text-ui-sm">
            <span class="min-w-0 text-foreground break-words">
              <span class="text-muted-foreground">{props.labels.selectedPathLabel}: </span>
              <For each={selectedPath()}>
                {(node, index) => (
                  <>
                    {index() > 0 ? " → " : ""}
                    <span class="font-medium">{node.label}</span>
                  </>
                )}
              </For>
            </span>
            <Show when={pathHasHighRisk()}>
              <span class="shrink-0 font-medium text-destructive-text">
                ▲ {props.labels.riskHigh}
              </span>
            </Show>
          </div>
        </Show>

        <div class="flex flex-col gap-2 border-t border-border pt-2.5 sm:flex-row sm:items-center">
          <Input
            size="sm"
            type="text"
            value={props.customText ?? ""}
            disabled={props.disabled}
            aria-label={props.labels.customInputLabel}
            placeholder={props.labels.customPlaceholder}
            onFocus={() => setMode("custom")}
            onInput={(e) => {
              setMode("custom");
              props.onCustomChange(e.currentTarget.value);
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter" && trimmedCustom().length > 0) {
                e.preventDefault();
                props.onSubmitCustom(trimmedCustom());
              }
            }}
            class="w-full min-w-0 flex-1"
          />
          <Button
            size="sm"
            variant="default"
            type="button"
            disabled={!canSubmit()}
            onClick={submit}
            class="shrink-0"
          >
            {isCustomSubmit() ? props.labels.sendCustom : props.labels.choosePath}
          </Button>
        </div>
      </Show>
    </section>
  );
}
