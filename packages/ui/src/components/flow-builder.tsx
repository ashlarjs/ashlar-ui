import { cn } from "../lib/utils";
import { Input } from "./input";
import { Button } from "./button";
import { createSignal, createMemo, Show, For } from "solid-js";

export type FlowNodeKind = "trigger" | "action" | "condition";

export interface FlowBranch {
  id: string;
  name: string;
  nodes: FlowNode[];
}

export interface FlowNode {
  id: string;
  kind: FlowNodeKind;
  title: string;
  detail?: string;
  branches?: FlowBranch[];
}

export interface FlowTrace {
  running: boolean;
  activeNodeId?: string;
  activeEdgeKey?: string;
  visitedNodeIds: string[];
  visitedEdgeKeys: string[];
}

export interface FlowInsertTarget {
  branchId: string | null;
  index: number;
}

export interface FlowBuilderLabels {
  heading: string;
  testRun: string;
  running: string;
  addStep: string;
  addAction: string;
  addCondition: string;
  deleteStep: string;
  stepPlaceholder: string;
  confirmAdd: string;
  cancel: string;
  triggerTag: string;
  actionTag: string;
  conditionTag: string;
}

export interface FlowBuilderProps {
  nodes: FlowNode[];
  trace?: FlowTrace;
  labels?: Partial<FlowBuilderLabels>;
  onInsertNode?: (target: FlowInsertTarget, kind: "action" | "condition", title: string) => void;
  onRenameNode?: (nodeId: string, title: string) => void;
  onDeleteNode?: (nodeId: string) => void;
  onRenameBranch?: (nodeId: string, branchId: string, name: string) => void;
  onTestRun?: () => void;
  class?: string;
}

const FLOW_CSS = `@keyframes ashlarPulseDown{0%{top:0;opacity:.3}20%{opacity:1}80%{opacity:1}100%{top:calc(100% - 8px);opacity:.3}}.ashlar-pulse{animation:ashlarPulseDown 360ms linear infinite}@media(prefers-reduced-motion:reduce){.ashlar-pulse{animation:none;top:50%}}`;

export function FlowBuilder(props: FlowBuilderProps) {
  const [openEdge, setOpenEdge] = createSignal<string | null>(null);
  const [insertKind, setInsertKind] = createSignal<"action" | "condition">("action");
  const [insertTitle, setInsertTitle] = createSignal("");
  const [editId, setEditId] = createSignal<string | null>(null);
  const [editDraft, setEditDraft] = createSignal("");

  const l = createMemo(() => ({
    heading: props.labels?.heading ?? "Automation Flow",
    testRun: props.labels?.testRun ?? "Test run",
    running: props.labels?.running ?? "Running...",
    addStep: props.labels?.addStep ?? "Add step",
    addAction: props.labels?.addAction ?? "Action",
    addCondition: props.labels?.addCondition ?? "If / else",
    deleteStep: props.labels?.deleteStep ?? "Delete step",
    stepPlaceholder: props.labels?.stepPlaceholder ?? "Step name",
    confirmAdd: props.labels?.confirmAdd ?? "Add",
    cancel: props.labels?.cancel ?? "Cancel",
    triggerTag: props.labels?.triggerTag ?? "Trigger",
    actionTag: props.labels?.actionTag ?? "Action",
    conditionTag: props.labels?.conditionTag ?? "If / else",
  }));

  const isRunning = () => Boolean(props.trace?.running);
  const edgeActive = (k: string) => props.trace?.activeEdgeKey === k;
  const edgeLit = (k: string) => edgeActive(k) || Boolean(props.trace?.visitedEdgeKeys.includes(k));
  const nodeActive = (id: string) => props.trace?.activeNodeId === id;
  const nodeDone = (id: string) =>
    Boolean(props.trace?.visitedNodeIds.includes(id)) && !nodeActive(id);

  const EdgeLine = (p: { edgeKey: string; branchId: string | null; index: number }) => (
    <div class="flex flex-col items-center">
      <div class="relative flex flex-col items-center py-0.5">
        <div
          class={`w-0.5 h-3.5 transition-colors motion-reduce:transition-none ${edgeLit(p.edgeKey) ? "bg-primary" : "bg-border"}`}
        />
        <Button
          size="sm"
          variant="ghost"
          type="button"
          aria-label={l().addStep}
          aria-expanded={openEdge() === p.edgeKey ? "true" : "false"}
          onClick={() => {
            setOpenEdge(openEdge() === p.edgeKey ? null : p.edgeKey);
            setInsertTitle("");
            setInsertKind("action");
          }}
          class={`w-5 h-5 rounded-full border text-ui-sm leading-none flex items-center justify-center outline-none focus-key:underline cursor-pointer ${edgeLit(p.edgeKey) ? "bg-primary text-primary-foreground border-border" : "bg-card text-muted-foreground border-border"}`}
        >
          +
        </Button>
        <div
          class={`w-0.5 h-3.5 transition-colors motion-reduce:transition-none ${edgeLit(p.edgeKey) ? "bg-primary" : "bg-border"}`}
        />
        <Show when={edgeActive(p.edgeKey)}>
          <span class="ashlar-pulse pointer-events-none absolute left-1/2 -translate-x-1/2 w-2 h-2 rounded-full bg-primary" />
        </Show>
      </div>
      <Show when={openEdge() === p.edgeKey}>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            const t = insertTitle().trim();
            if (!t) return;
            props.onInsertNode?.({ branchId: p.branchId, index: p.index }, insertKind(), t);
            setOpenEdge(null);
          }}
          class="my-1 bg-card border border-border rounded-lg p-2 flex flex-col gap-1.5 w-52"
        >
          <div class="flex gap-1">
            <Button
              size="sm"
              variant="outline"
              type="button"
              aria-pressed={insertKind() === "action" ? "true" : "false"}
              onClick={() => setInsertKind("action")}
              class={`flex-1 text-ui-sm py-0.5 rounded-lg border border-border outline-none focus-key:underline cursor-pointer ${insertKind() === "action" ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"}`}
            >
              {l().addAction}
            </Button>
            <Button
              size="sm"
              variant="outline"
              type="button"
              aria-pressed={insertKind() === "condition" ? "true" : "false"}
              onClick={() => setInsertKind("condition")}
              class={`flex-1 text-ui-sm py-0.5 rounded-lg border border-border outline-none focus-key:underline cursor-pointer ${insertKind() === "condition" ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"}`}
            >
              {l().addCondition}
            </Button>
          </div>
          <Input
            size="sm"
            type="text"
            autofocus
            value={insertTitle()}
            placeholder={l().stepPlaceholder}
            aria-label={l().stepPlaceholder}
            onInput={(e) => setInsertTitle(e.currentTarget.value)}
            onKeyDown={(e) => {
              if (e.key === "Escape") setOpenEdge(null);
            }}
            class=""
          />
          <div class="flex justify-end gap-1.5">
            <Button size="sm" variant="ghost" type="button" onClick={() => setOpenEdge(null)}>
              {l().cancel}
            </Button>
            <Button size="sm" variant="default" type="submit" disabled={!insertTitle().trim()}>
              {l().confirmAdd}
            </Button>
          </div>
        </form>
      </Show>
    </div>
  );

  const Sequence = (p: { branchId: string | null; nodes: FlowNode[] }) => {
    const prefix = () => (p.branchId ? `b:${p.branchId}` : "root");
    return (
      <div class="flex flex-col items-center">
        <Show when={p.branchId !== null}>
          <EdgeLine edgeKey={`${prefix()}:0`} branchId={p.branchId} index={0} />
        </Show>
        <For each={p.nodes}>
          {(node, idx) => (
            <div class="flex flex-col items-center">
              <div
                class={`w-52 rounded-lg border px-2.5 py-2 transition-colors motion-reduce:transition-none ${nodeActive(node.id) ? "bg-muted border-foreground" : "bg-card border-border"}`}
              >
                <div class="flex items-center justify-between gap-1.5 mb-0.5">
                  <span class="text-ui-sm text-muted-foreground">
                    {node.kind === "trigger"
                      ? l().triggerTag
                      : node.kind === "condition"
                        ? l().conditionTag
                        : l().actionTag}
                  </span>
                  <div class="flex items-center gap-1">
                    <Show when={nodeActive(node.id)}>
                      <span class="w-2 h-2 rounded-full bg-primary animate-pulse motion-reduce:animate-none" />
                    </Show>
                    <Show when={nodeDone(node.id)}>
                      <span class="text-ui-sm text-foreground">✓</span>
                    </Show>
                    <Show when={node.kind !== "trigger"}>
                      <Button
                        size="sm"
                        variant="ghost"
                        type="button"
                        aria-label={l().deleteStep}
                        onClick={() => props.onDeleteNode?.(node.id)}
                        class="text-destructive-text"
                      >
                        ×
                      </Button>
                    </Show>
                  </div>
                </div>
                <Show
                  when={editId() === `n:${node.id}`}
                  fallback={
                    <button
                      type="button"
                      onClick={() => {
                        setEditId(`n:${node.id}`);
                        setEditDraft(node.title);
                      }}
                      class="text-left text-ui font-medium text-foreground w-full truncate outline-none focus-key:underline cursor-text"
                    >
                      {node.title}
                    </button>
                  }
                >
                  <Input
                    size="sm"
                    type="text"
                    autofocus
                    aria-label={l().stepPlaceholder}
                    value={editDraft()}
                    onInput={(e) => setEditDraft(e.currentTarget.value)}
                    onBlur={() => {
                      const t = editDraft().trim();
                      if (t) props.onRenameNode?.(node.id, t);
                      setEditId(null);
                    }}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        const t = editDraft().trim();
                        if (t) props.onRenameNode?.(node.id, t);
                        setEditId(null);
                      }
                      if (e.key === "Escape") setEditId(null);
                    }}
                    class="w-full"
                  />
                </Show>
                <Show when={node.detail}>
                  <p class="text-ui-sm text-muted-foreground truncate">{node.detail}</p>
                </Show>
              </div>
              <Show when={node.kind === "condition" && node.branches && node.branches.length > 0}>
                <div class="flex flex-col items-center">
                  <div
                    class={`w-0.5 h-3 ${nodeDone(node.id) || nodeActive(node.id) ? "bg-primary" : "bg-border"}`}
                  />
                  <div class="flex items-start gap-4 border-t border-border pt-2">
                    <For each={node.branches ?? []}>
                      {(branch) => (
                        <div class="flex flex-col items-center">
                          <Show
                            when={editId() === `b:${branch.id}`}
                            fallback={
                              <Button
                                size="sm"
                                variant="ghost"
                                type="button"
                                onClick={() => {
                                  setEditId(`b:${branch.id}`);
                                  setEditDraft(branch.name);
                                }}
                                class={`text-ui-sm px-2 py-0.5 rounded-lg border outline-none focus-key:underline cursor-text ${edgeLit(`b:${branch.id}:0`) ? "bg-primary text-primary-foreground border-border" : "bg-muted text-foreground border-border"}`}
                              >
                                {branch.name}
                              </Button>
                            }
                          >
                            <Input
                              size="sm"
                              type="text"
                              autofocus
                              aria-label={l().stepPlaceholder}
                              value={editDraft()}
                              onInput={(e) => setEditDraft(e.currentTarget.value)}
                              onBlur={() => {
                                const t = editDraft().trim();
                                if (t) props.onRenameBranch?.(node.id, branch.id, t);
                                setEditId(null);
                              }}
                              onKeyDown={(e) => {
                                if (e.key === "Enter") {
                                  const t = editDraft().trim();
                                  if (t) props.onRenameBranch?.(node.id, branch.id, t);
                                  setEditId(null);
                                }
                                if (e.key === "Escape") setEditId(null);
                              }}
                              class="w-28"
                            />
                          </Show>
                          <Sequence branchId={branch.id} nodes={branch.nodes} />
                        </div>
                      )}
                    </For>
                  </div>
                </div>
              </Show>
              <EdgeLine
                edgeKey={`${prefix()}:${idx() + 1}`}
                branchId={p.branchId}
                index={idx() + 1}
              />
            </div>
          )}
        </For>
      </div>
    );
  };

  return (
    <section
      data-slot="flow-builder"
      data-visualization=""
      aria-busy={isRunning() ? "true" : "false"}
      class={cn(
        "bg-card text-foreground border border-border rounded-lg p-3.5 flex flex-col gap-3",
        props.class,
      )}
    >
      <style>{FLOW_CSS}</style>
      <header class="flex items-center justify-between gap-2">
        <h3 class="text-ui font-medium truncate">{l().heading}</h3>
        <Button
          size="sm"
          variant="default"
          type="button"
          disabled={isRunning()}
          onClick={() => props.onTestRun?.()}
        >
          {isRunning() ? l().running : l().testRun}
        </Button>
      </header>
      <div class="overflow-x-auto pb-1">
        <div class="min-w-fit mx-auto">
          <Sequence branchId={null} nodes={props.nodes} />
        </div>
      </div>
    </section>
  );
}
