import { cn } from "../lib/utils";
import { ArrowUpIcon, ArrowDownIcon, XIcon } from "../icons";
import { Progress } from "./progress";
import { Input } from "./input";
import { Button } from "./button";
import { createSignal, createMemo, createEffect, Show, For, onCleanup } from "solid-js";

export type AgentPlanStepStatus = "pending" | "running" | "done" | "failed";
export type AgentPlanPhase = "review" | "running" | "completed" | "failed";

export interface AgentPlanStep {
  id: string;
  title: string;
  detail?: string;
  status: AgentPlanStepStatus;
  startedAt?: number;
  durationMs?: number;
  error?: string;
}

export interface AgentPlanLabels {
  heading: string;
  run: string;
  running: string;
  completed: string;
  failed: string;
  addStep: string;
  addPlaceholder: string;
  rename: string;
  remove: string;
  moveUp: string;
  moveDown: string;
  retryFrom: string;
  empty: string;
  dragHandle?: string;
}

export interface AgentPlanProps {
  steps: AgentPlanStep[];
  phase: AgentPlanPhase;
  labels?: Partial<AgentPlanLabels>;
  onRenameStep?: (id: string, title: string) => void;
  onReorderSteps?: (fromIndex: number, toIndex: number) => void;
  onRemoveStep?: (id: string) => void;
  onAddStep?: (title: string) => void;
  onRun?: () => void;
  onRetryFrom?: (id: string) => void;
  class?: string;
}

type DragMode = "pointer" | "keyboard" | null;

const fmtMs = (ms: number): string =>
  ms < 60_000
    ? `${(ms / 1000).toFixed(1)}s`
    : `${Math.floor(ms / 60_000)}m ${Math.floor((ms % 60_000) / 1000)}s`;

export function AgentPlan(props: AgentPlanProps) {
  const [now, setNow] = createSignal(Date.now());
  const [editingId, setEditingId] = createSignal<string | null>(null);
  const [editDraft, setEditDraft] = createSignal("");
  const [newTitle, setNewTitle] = createSignal("");
  const [dragMode, setDragMode] = createSignal<DragMode>(null);
  const [dragIdx, setDragIdx] = createSignal<number | null>(null);
  const [overIdx, setOverIdx] = createSignal<number | null>(null);
  let slots: { top: number; height: number }[] = [];
  let origin = 0;
  let order: string[] = [];
  const [delta, setDelta] = createSignal(0);

  let listEl: HTMLOListElement | undefined;
  let activePointerId: number | null = null;
  let captureEl: HTMLElement | null = null;
  let dropHandled = false;

  const canEdit = createMemo(() => props.phase === "review");
  const canReorder = createMemo(() => canEdit() && props.steps.length > 1);
  const hasRunning = createMemo(() => props.steps.some((s) => s.status === "running"));
  const doneCount = createMemo(() => props.steps.filter((s) => s.status === "done").length);
  const pct = createMemo(() =>
    props.steps.length ? Math.round((doneCount() / props.steps.length) * 100) : 0,
  );

  const releaseCapture = () => {
    if (captureEl && activePointerId !== null) {
      try {
        if (captureEl.hasPointerCapture?.(activePointerId)) {
          captureEl.releasePointerCapture(activePointerId);
        }
      } catch {}
    }
    captureEl = null;
    activePointerId = null;
  };

  const resetDrag = () => {
    releaseCapture();
    setDragMode(null);
    setDragIdx(null);
    setOverIdx(null);
    setDelta(0);
  };

  const cancelDrag = () => {
    dropHandled = true;
    resetDrag();
  };

  const commitDrop = (from: number | null, to: number | null) => {
    if (dropHandled) return;
    dropHandled = true;
    resetDrag();
    if (
      from !== null &&
      to !== null &&
      from !== to &&
      from >= 0 &&
      to >= 0 &&
      from < props.steps.length &&
      to < props.steps.length
    ) {
      props.onReorderSteps?.(from, to);
    }
  };

  const measure = () => {
    order = props.steps.map((step) => step.id);
    slots = Array.from(listEl?.querySelectorAll<HTMLElement>("[data-plan-step]") ?? [], (el) => ({
      top: el.offsetTop,
      height: el.offsetHeight,
    }));
  };
  const targetIndexFromY = (y: number) => {
    const rect = listEl?.getBoundingClientRect();
    if (!rect || y < rect.top - 8 || y > rect.bottom + 8) return null;
    const i = slots.findIndex((row) => y - rect.top < row.top + row.height);
    return i < 0 ? slots.length - 1 : i;
  };
  const displacement = (i: number) => {
    const from = dragIdx(),
      to = overIdx();
    if (from === null || to === null || !slots[from] || !slots[to]) return 0;
    if (i === from) {
      if (dragMode() === "pointer") return delta();
      return (
        slots[to].top - slots[from].top + (to > from ? slots[to].height - slots[from].height : 0)
      );
    }
    const gap = slots.length > 1 ? slots[1].top - slots[0].top - slots[0].height : 0;
    const shift = slots[from].height + gap;
    return i > from && i <= to ? -shift : i < from && i >= to ? shift : 0;
  };
  const focusHandle = (id: string) => {
    queueMicrotask(() => {
      if (!listEl) return;
      for (const el of listEl.querySelectorAll<HTMLElement>("[data-step-handle]")) {
        if (el.dataset.stepHandle === id) {
          el.focus();
          break;
        }
      }
    });
  };

  onCleanup(() => {
    releaseCapture();
  });

  createEffect(hasRunning, (running) => {
    if (!running) return;
    setNow(Date.now());
    const id = setInterval(() => setNow(Date.now()), 100);
    return () => clearInterval(id);
  });

  createEffect(canEdit, (editable) => {
    if (editable) return;
    cancelDrag();
    setEditingId(null);
  });

  // While a step is dragged: a changed list, Escape or leaving the window cancels the drag.
  createEffect(
    () => [dragMode(), props.steps.map((step) => step.id)] as const,
    ([mode, ids]) => {
      if (mode === null) return;
      if (ids.length !== order.length || ids.some((id, i) => id !== order[i])) {
        cancelDrag();
        return;
      }
      const onKeyDown = (e: KeyboardEvent) => {
        if (e.key !== "Escape") return;
        e.preventDefault();
        cancelDrag();
      };
      const onBlur = () => cancelDrag();
      window.addEventListener("keydown", onKeyDown, true);
      window.addEventListener("blur", onBlur);
      return () => {
        window.removeEventListener("keydown", onKeyDown, true);
        window.removeEventListener("blur", onBlur);
      };
    },
  );

  const stepMs = (s: AgentPlanStep): number | undefined =>
    s.status === "running" && s.startedAt !== undefined
      ? Math.max(0, now() - s.startedAt)
      : s.durationMs;

  const totalMs = createMemo(() => props.steps.reduce((sum, s) => sum + (stepMs(s) ?? 0), 0));

  const l = createMemo(() => ({
    heading: props.labels?.heading ?? "Plan",
    run: props.labels?.run ?? "Run plan",
    running: props.labels?.running ?? "Running",
    completed: props.labels?.completed ?? "Completed",
    failed: props.labels?.failed ?? "Failed",
    addStep: props.labels?.addStep ?? "Add",
    addPlaceholder: props.labels?.addPlaceholder ?? "Add step",
    rename: props.labels?.rename ?? "Rename",
    remove: props.labels?.remove ?? "Remove",
    moveUp: props.labels?.moveUp ?? "Move up",
    moveDown: props.labels?.moveDown ?? "Move down",
    retryFrom: props.labels?.retryFrom ?? "Retry from here",
    empty: props.labels?.empty ?? "No steps",
    dragHandle: props.labels?.dragHandle ?? "Drag to reorder",
  }));

  const commitEdit = (id: string) => {
    if (editingId() !== id) return;
    const t = editDraft().trim();
    setEditingId(null);
    if (t) props.onRenameStep?.(id, t);
  };

  return (
    <section
      data-slot="agent-plan"
      data-visualization="agent-plan"
      aria-busy={props.phase === "running" ? "true" : "false"}
      class={cn(
        "bg-card text-foreground border border-border/70 rounded-xl p-3.5 flex flex-col gap-3",
        props.class,
      )}
    >
      <header class="flex items-center justify-between gap-2 flex-wrap">
        <div class="flex items-center gap-2 min-w-0">
          <h3 class="text-ui font-medium truncate">{l().heading}</h3>
          <span class="text-ui-sm text-muted-foreground tabular-nums">
            {doneCount()}/{props.steps.length}
          </span>
          <Show when={totalMs() > 0}>
            <span class="text-ui-sm text-muted-foreground tabular-nums">{fmtMs(totalMs())}</span>
          </Show>
        </div>
        <Show
          when={canEdit()}
          fallback={
            <span
              class={`text-ui-sm font-medium ${props.phase === "completed" ? "text-success-text" : props.phase === "failed" ? "text-destructive-text" : "text-muted-foreground"}`}
            >
              {props.phase === "completed"
                ? l().completed
                : props.phase === "failed"
                  ? l().failed
                  : l().running}
            </span>
          }
        >
          <Button
            size="sm"
            variant="default"
            type="button"
            disabled={props.steps.length === 0}
            onClick={() => props.onRun?.()}
          >
            {l().run}
          </Button>
        </Show>
      </header>
      <span class="sr-only" role="status">
        {dragMode() === "keyboard" && dragIdx() !== null
          ? `${props.steps[dragIdx()!]?.title} · ${(overIdx() ?? 0) + 1} / ${props.steps.length}`
          : ""}
      </span>
      <Show when={!canEdit()}>
        <Progress size="sm" aria-label={l().heading} value={pct()} />
      </Show>
      <Show
        when={props.steps.length > 0}
        fallback={<p class="text-ui-sm text-muted-foreground py-3 text-center">{l().empty}</p>}
      >
        <ol
          ref={(el) => {
            listEl = el;
          }}
          data-plot-body=""
          class="relative flex flex-col gap-0.5"
        >
          <For each={props.steps}>
            {(step, index) => {
              const elapsed = () => stepMs(step);
              const isDragging = () => dragIdx() === index();
              return (
                <li
                  data-plan-step={step.id}

                  style={{
                    transform: dragMode() ? `translateY(${displacement(index())}px)` : undefined,
                  }}
                  class={`group/step rounded-lg px-1 py-2 ${isDragging() ? "relative z-10 bg-card shadow-raised-hover select-none" : step.status === "running" ? "bg-muted" : "hover:bg-muted/60 focus-within:bg-muted/60"} ${dragMode() && (!isDragging() || dragMode() === "keyboard") ? "motion-safe:transition-transform motion-safe:duration-150 motion-safe:ease-out" : ""}`}
                >
                  <div class="flex items-start gap-2">
                    <Show when={canEdit()}>
                      <button
                        type="button"
                        data-step-handle={step.id}
                        disabled={!canReorder()}
                        aria-label={`${l().dragHandle} · ${step.title}`}
                        aria-pressed={
                          dragMode() === "keyboard" && dragIdx() === index() ? "true" : "false"
                        }
                        aria-keyshortcuts="Space Enter ArrowUp ArrowDown Escape"
                        onPointerDown={(e) => {
                          if (!canReorder() || !e.isPrimary || dragMode() !== null) return;
                          if (e.button !== 0 || activePointerId !== null) return;
                          e.preventDefault();
                          if (editingId() !== null) setEditingId(null);
                          dropHandled = false;
                          activePointerId = e.pointerId;
                          captureEl = e.currentTarget;
                          e.currentTarget.focus({ preventScroll: true });
                          try {
                            e.currentTarget.setPointerCapture(e.pointerId);
                          } catch {
                            cancelDrag();
                            return;
                          }
                          measure();
                          origin = e.clientY;
                          setDragMode("pointer");
                          setDragIdx(index());
                          setOverIdx(index());
                        }}
                        onPointerMove={(e) => {
                          if (dragMode() !== "pointer" || e.pointerId !== activePointerId) return;
                          e.preventDefault();
                          setDelta(e.clientY - origin);
                          const next = targetIndexFromY(e.clientY);
                          if (next !== null) setOverIdx(next);
                        }}
                        onPointerUp={(e) => {
                          if (dragMode() !== "pointer" || e.pointerId !== activePointerId) return;
                          e.preventDefault();
                          const to = targetIndexFromY(e.clientY);
                          commitDrop(dragIdx(), to);
                        }}
                        onPointerCancel={(e) => {
                          if (dragMode() !== "pointer" || e.pointerId !== activePointerId) return;
                          cancelDrag();
                        }}
                        onLostPointerCapture={(e) => {
                          if (dragMode() !== "pointer" || e.pointerId !== activePointerId) return;
                          cancelDrag();
                        }}
                        onKeyDown={(e) => {
                          if (!canReorder()) return;
                          const i = index();
                          const kbActive = dragMode() === "keyboard" && dragIdx() === i;
                          if (e.key === " " || e.key === "Enter") {
                            e.preventDefault();
                            if (kbActive) {
                              commitDrop(dragIdx(), overIdx());
                              focusHandle(step.id);
                            } else {
                              dropHandled = false;
                              measure();
                              setDragMode("keyboard");
                              setDragIdx(i);
                              setOverIdx(i);
                            }
                            return;
                          }
                          if (e.key === "ArrowUp" || e.key === "ArrowDown") {
                            e.preventDefault();
                            const delta = e.key === "ArrowUp" ? -1 : 1;
                            if (kbActive) {
                              const cur = overIdx() ?? i;
                              setOverIdx(
                                Math.max(0, Math.min(props.steps.length - 1, cur + delta)),
                              );
                            } else {
                              const to = i + delta;
                              if (to >= 0 && to < props.steps.length) {
                                props.onReorderSteps?.(i, to);
                                focusHandle(step.id);
                              }
                            }
                            return;
                          }
                          if (e.key === "Escape" && kbActive) {
                            e.preventDefault();
                            cancelDrag();
                          }
                        }}
                        onBlur={() => {
                          if (dragMode() === "keyboard" && dragIdx() === index()) cancelDrag();
                        }}
                        class="touch-none select-none shrink-0 mt-0.5 w-6 h-6 rounded flex items-center justify-center text-muted-foreground hover:text-foreground disabled:opacity-30 cursor-grab active:cursor-grabbing outline-none focus-key:underline"
                      >
                        <svg
                          viewBox="0 0 12 16"
                          class="w-3 h-4 pointer-events-none"
                          fill="currentColor"
                          aria-hidden="true"
                        >
                          <circle cx="3.5" cy="3.5" r="1.15" />
                          <circle cx="8.5" cy="3.5" r="1.15" />
                          <circle cx="3.5" cy="8" r="1.15" />
                          <circle cx="8.5" cy="8" r="1.15" />
                          <circle cx="3.5" cy="12.5" r="1.15" />
                          <circle cx="8.5" cy="12.5" r="1.15" />
                        </svg>
                      </button>
                    </Show>
                    <span
                      class={`mt-0.5 w-5 h-5 shrink-0 rounded-full border border-border flex items-center justify-center text-ui-sm tabular-nums ${step.status === "done" ? "text-foreground bg-muted" : step.status === "failed" ? "text-destructive-text bg-muted" : step.status === "running" ? "bg-primary text-primary-foreground animate-pulse motion-reduce:animate-none" : "text-muted-foreground bg-muted"}`}
                    >
                      {step.status === "done" ? "✓" : step.status === "failed" ? "✕" : index() + 1}
                    </span>
                    <div class="min-w-0 flex-1">
                      <Show
                        when={editingId() === step.id}
                        fallback={
                          <button
                            type="button"
                            disabled={!canEdit()}
                            aria-label={`${l().rename} · ${step.title}`}
                            onClick={() => {
                              if (!canEdit()) return;
                              setEditingId(step.id);
                              setEditDraft(step.title);
                            }}
                            class={`text-left text-ui font-medium w-full [overflow-wrap:anywhere] outline-none focus-key:underline ${canEdit() ? "cursor-text" : "cursor-default"} ${step.status === "done" ? "text-muted-foreground" : "text-foreground"}`}
                          >
                            {step.title}
                          </button>
                        }
                      >
                        <Input
                          size="sm"
                          type="text"
                          value={editDraft()}
                          aria-label={`${l().rename} · ${step.title}`}
                          autofocus
                          onInput={(e) => setEditDraft(e.currentTarget.value)}
                          onBlur={() => commitEdit(step.id)}
                          onKeyDown={(e) => {
                            if (e.key === "Enter") commitEdit(step.id);
                            if (e.key === "Escape") setEditingId(null);
                          }}
                          class="w-full"
                        />
                      </Show>
                      <Show when={step.detail}>
                        <p class="text-ui-sm text-muted-foreground [overflow-wrap:anywhere]">
                          {step.detail}
                        </p>
                      </Show>
                      <Show when={step.status === "failed" && step.error}>
                        <p class="text-ui-sm text-destructive-text mt-1">{step.error}</p>
                      </Show>
                    </div>
                    <div class="flex items-center gap-1.5 shrink-0 motion-safe:transition-opacity [@media(hover:hover)]:opacity-0 group-hover/step:opacity-100 group-focus-within/step:opacity-100">
                      <Show when={elapsed() !== undefined}>
                        <span class="text-ui-sm text-muted-foreground tabular-nums">
                          {fmtMs(elapsed()!)}
                        </span>
                      </Show>
                      <Show when={step.status === "failed"}>
                        <Button
                          size="sm"
                          variant="default"
                          type="button"
                          onClick={() => props.onRetryFrom?.(step.id)}
                        >
                          {l().retryFrom}
                        </Button>
                      </Show>
                      <Show when={canEdit()}>
                        <Button
                          size="icon-xs"
                          tooltip={false}
                          variant="ghost"
                          type="button"
                          disabled={index() === 0}
                          aria-label={`${l().moveUp} · ${step.title}`}
                          onClick={() => props.onReorderSteps?.(index(), index() - 1)}
                        >
                          <ArrowUpIcon />
                        </Button>
                        <Button
                          size="icon-xs"
                          tooltip={false}
                          variant="ghost"
                          type="button"
                          disabled={index() === props.steps.length - 1}
                          aria-label={`${l().moveDown} · ${step.title}`}
                          onClick={() => props.onReorderSteps?.(index(), index() + 1)}
                        >
                          <ArrowDownIcon />
                        </Button>
                        <Button
                          size="icon-xs"
                          tooltip={false}
                          variant="ghost"
                          type="button"
                          aria-label={`${l().remove} · ${step.title}`}
                          onClick={() => props.onRemoveStep?.(step.id)}
                          class="text-destructive-text"
                        >
                          <XIcon />
                        </Button>
                      </Show>
                    </div>
                  </div>
                </li>
              );
            }}
          </For>
        </ol>
      </Show>
      <Show when={canEdit()}>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            const t = newTitle().trim();
            if (!t) return;
            props.onAddStep?.(t);
            setNewTitle("");
          }}
          class="flex items-center gap-2 pt-1"
        >
          <Input
            size="sm"
            type="text"
            value={newTitle()}
            placeholder={l().addPlaceholder}
            aria-label={l().addPlaceholder}
            onInput={(e) => setNewTitle(e.currentTarget.value)}
            class="flex-1 min-w-0"
          />
          <Button size="sm" variant="outline" type="submit" disabled={!newTitle().trim()}>
            {l().addStep}
          </Button>
        </form>
      </Show>
    </section>
  );
}
