import { cn } from "../lib/utils";
import { SegmentedControl } from "./segmented-control";
import { Button } from "./button";
import { createSignal, createMemo, onCleanup, Show, For } from "solid-js";

export type DelegateMode = "manual" | "auto";

export interface DelegateTask {
  id: string;
  title: string;
  durationMin: number;
  tag?: string;
}

export interface DelegateAgent {
  id: string;
  name: string;
  role?: string;
  busyUntilMin: number;
  activeTasks: DelegateTask[];
}

export interface DelegateBoardLabels {
  title: string;
  modeManual: string;
  modeAuto: string;
  queueTitle: string;
  queueEmpty: string;
  freeNow: string;
  busyUntil: string;
  nextUp: string;
  minUnit: string;
  autoHint: string;
  dragHint: string;
  unassignAria: string;
}

export interface DelegateBoardProps {
  nowMin: number;
  mode: DelegateMode;
  onModeChange: (mode: DelegateMode) => void;
  queue: DelegateTask[];
  agents: DelegateAgent[];
  onAssign: (taskId: string, agentId: string) => void;
  onUnassign?: (taskId: string, agentId: string) => void;
  formatTime?: (minutes: number) => string;
  labels: DelegateBoardLabels;
  class?: string;
}

interface PointerDragState {
  pointerId: number;
  taskId: string;
  pointerType: string;
  handleEl: HTMLElement;
}

const defaultFormatTime = (minutes: number) => {
  const m = ((Math.round(minutes) % 1440) + 1440) % 1440;
  return `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
};

export function DelegateBoard(props: DelegateBoardProps) {
  const [dragId, setDragId] = createSignal<string | null>(null);
  const [selectedId, setSelectedId] = createSignal<string | null>(null);
  const [hoverAgentId, setHoverAgentId] = createSignal<string | null>(null);
  const [pointerDrag, setPointerDrag] = createSignal<PointerDragState | null>(null);
  const [pointerPos, setPointerPos] = createSignal({ x: 0, y: 0 });

  let boardRef: HTMLElement | undefined;
  let dragDropped = false;
  let suppressClickUntil = 0;
  let listenersAttached = false;

  const fmt = (min: number) => (props.formatTime ? props.formatTime(min) : defaultFormatTime(min));

  const isDragging = createMemo(() => props.mode === "manual" && !!(pointerDrag() || dragId()));

  const activeTaskId = createMemo(() =>
    props.mode === "manual" ? (pointerDrag()?.taskId ?? dragId() ?? selectedId()) : null,
  );

  const activeTask = createMemo(() => {
    const id = activeTaskId();
    return id ? (props.queue.find((t) => t.id === id) ?? null) : null;
  });

  const pointerDragTask = createMemo(() => {
    if (props.mode !== "manual") return null;
    const id = pointerDrag()?.taskId;
    return id ? (props.queue.find((t) => t.id === id) ?? null) : null;
  });

  const earliestAgentId = createMemo(() => {
    let best: DelegateAgent | null = null;
    for (const a of props.agents) {
      if (
        !best ||
        Math.max(props.nowMin, a.busyUntilMin) < Math.max(props.nowMin, best.busyUntilMin)
      ) {
        best = a;
      }
    }
    return best?.id ?? null;
  });

  const horizonMin = createMemo(() => {
    const extra = activeTask()?.durationMin ?? props.queue[0]?.durationMin ?? 0;
    let maxLoad = 90;
    for (const a of props.agents) {
      const load = Math.max(0, a.busyUntilMin - props.nowMin) + extra;
      if (load > maxLoad) maxLoad = load;
    }
    return maxLoad;
  });

  const releaseCapture = (drag: PointerDragState | null) => {
    if (!drag) return;
    try {
      if (drag.handleEl.hasPointerCapture?.(drag.pointerId)) {
        drag.handleEl.releasePointerCapture(drag.pointerId);
      }
    } catch {
      // Ignore synthetic or detached target release errors
    }
  };

  const focusDataNode = (attr: string, key: "delegateTaskId" | "delegateAgentId", id: string) => {
    if (!boardRef) return;
    for (const el of boardRef.querySelectorAll<HTMLElement>(`[${attr}]`)) {
      if (el.dataset[key] === id) {
        el.focus();
        return;
      }
    }
  };

  const findAgentAtPoint = (x: number, y: number): string | null => {
    if (typeof document !== "undefined" && typeof document.elementFromPoint === "function") {
      const card = document
        .elementFromPoint(x, y)
        ?.closest<HTMLElement>("[data-delegate-agent-id]");
      return card && (!boardRef || boardRef.contains(card))
        ? (card.dataset.delegateAgentId ?? null)
        : null;
    }
    if (!boardRef) return null;
    for (const card of boardRef.querySelectorAll<HTMLElement>("[data-delegate-agent-id]")) {
      const r = card.getBoundingClientRect();
      if (
        r.width > 0 &&
        r.height > 0 &&
        x >= r.left &&
        x <= r.right &&
        y >= r.top &&
        y <= r.bottom
      ) {
        return card.dataset.delegateAgentId ?? null;
      }
    }
    return null;
  };

  const handleWindowBlur = () => {
    if (pointerDrag()) cancelPointerDrag();
  };

  const handleWindowKeyDown = (e: KeyboardEvent) => {
    if (e.key !== "Escape") return;
    if (pointerDrag()) {
      e.preventDefault();
      cancelPointerDrag();
      return;
    }
    if (dragId()) {
      e.preventDefault();
      setDragId(null);
      setHoverAgentId(null);
      syncWindowListeners();
      return;
    }
    const tid = selectedId();
    if (tid) {
      e.preventDefault();
      setSelectedId(null);
      setHoverAgentId(null);
      syncWindowListeners();
      focusDataNode("data-delegate-task-id", "delegateTaskId", tid);
    }
  };

  const syncWindowListeners = () => {
    if (typeof window === "undefined") return;
    const needed = !!(pointerDrag() || dragId() || selectedId());
    if (needed && !listenersAttached) {
      window.addEventListener("keydown", handleWindowKeyDown);
      window.addEventListener("blur", handleWindowBlur);
      listenersAttached = true;
    } else if (!needed && listenersAttached) {
      window.removeEventListener("keydown", handleWindowKeyDown);
      window.removeEventListener("blur", handleWindowBlur);
      listenersAttached = false;
    }
  };

  const cancelPointerDrag = () => {
    const drag = pointerDrag();
    if (!drag) return;
    setPointerDrag(null);
    setHoverAgentId(null);
    releaseCapture(drag);
    syncWindowListeners();
  };

  const clearAllInteractions = () => {
    const drag = pointerDrag();
    setPointerDrag(null);
    setDragId(null);
    setSelectedId(null);
    setHoverAgentId(null);
    releaseCapture(drag);
    syncWindowListeners();
  };

  onCleanup(() => {
    releaseCapture(pointerDrag());
    if (typeof window !== "undefined" && listenersAttached) {
      window.removeEventListener("keydown", handleWindowKeyDown);
      window.removeEventListener("blur", handleWindowBlur);
      listenersAttached = false;
    }
  });

  const assignTo = (agentId: string, explicitTaskId?: string | null) => {
    if (props.mode !== "manual") return;
    const tid = explicitTaskId ?? activeTaskId();
    if (!tid || !props.queue.some((t) => t.id === tid)) {
      clearAllInteractions();
      return;
    }
    clearAllInteractions();
    props.onAssign(tid, agentId);
  };

  const handleTaskClick = (task: DelegateTask) => {
    if (Date.now() < suppressClickUntil) return;
    if (props.mode === "auto") {
      const target = earliestAgentId();
      if (target) props.onAssign(task.id, target);
      return;
    }
    setSelectedId((prev) => {
      const next = prev === task.id ? null : task.id;
      if (!next) setHoverAgentId(null);
      return next;
    });
    syncWindowListeners();
  };

  const handleTaskKeyDown = (e: KeyboardEvent, task: DelegateTask) => {
    if (props.mode !== "manual") return;
    if (e.key === "ArrowDown" && selectedId() === task.id && props.agents.length > 0) {
      e.preventDefault();
      focusDataNode("data-delegate-agent-id", "delegateAgentId", props.agents[0].id);
    }
  };

  const handleNativeDragStart = (e: DragEvent, task: DelegateTask) => {
    if (props.mode !== "manual" || pointerDrag()) {
      e.preventDefault();
      return;
    }
    dragDropped = false;
    setSelectedId(null);
    setDragId(task.id);
    if (e.dataTransfer) {
      e.dataTransfer.effectAllowed = "move";
      e.dataTransfer.setData("text/plain", task.id);
    }
    syncWindowListeners();
  };

  const handleNativeDragEnd = () => {
    dragDropped = false;
    setDragId(null);
    setHoverAgentId(null);
    syncWindowListeners();
  };

  const handleHandlePointerDown = (
    e: PointerEvent & { currentTarget: HTMLElement },
    task: DelegateTask,
  ) => {
    if (props.mode !== "manual" || e.pointerType === "mouse" || !e.isPrimary) return;
    if (pointerDrag() || dragId()) return;
    e.preventDefault();
    e.stopPropagation();
    dragDropped = false;
    setSelectedId(null);
    setPointerPos({ x: e.clientX, y: e.clientY });
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Ignore synthetic events without an active pointer
    }
    setPointerDrag({
      pointerId: e.pointerId,
      taskId: task.id,
      pointerType: e.pointerType,
      handleEl: e.currentTarget,
    });
    setHoverAgentId(findAgentAtPoint(e.clientX, e.clientY));
    syncWindowListeners();
  };

  const handleHandlePointerMove = (e: PointerEvent) => {
    const drag = pointerDrag();
    if (!drag || drag.pointerId !== e.pointerId) return;
    if (props.mode !== "manual") {
      cancelPointerDrag();
      return;
    }
    e.preventDefault();
    setPointerPos({ x: e.clientX, y: e.clientY });
    setHoverAgentId(findAgentAtPoint(e.clientX, e.clientY));
  };

  const handleHandlePointerUp = (e: PointerEvent) => {
    const drag = pointerDrag();
    if (!drag || drag.pointerId !== e.pointerId) return;
    e.preventDefault();
    e.stopPropagation();
    const targetAgentId = props.mode === "manual" ? findAgentAtPoint(e.clientX, e.clientY) : null;
    setPointerDrag(null);
    setHoverAgentId(null);
    releaseCapture(drag);
    suppressClickUntil = Date.now() + 400;
    if (targetAgentId && !dragDropped) {
      dragDropped = true;
      assignTo(targetAgentId, drag.taskId);
    } else {
      syncWindowListeners();
    }
  };

  const handleHandlePointerCancel = (e: PointerEvent) => {
    const drag = pointerDrag();
    if (!drag || drag.pointerId !== e.pointerId) return;
    cancelPointerDrag();
  };

  const handleAgentKeyDown = (
    e: KeyboardEvent & { currentTarget: HTMLElement },
    agentId: string,
  ) => {
    if (e.target !== e.currentTarget || !activeTask()) return;
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      assignTo(agentId);
      return;
    }
    const list = props.agents;
    const idx = list.findIndex((a) => a.id === agentId);
    if (idx < 0 || list.length < 2) return;
    let nextIdx = -1;
    if (e.key === "ArrowRight" || e.key === "ArrowDown") nextIdx = (idx + 1) % list.length;
    else if (e.key === "ArrowLeft" || e.key === "ArrowUp")
      nextIdx = (idx - 1 + list.length) % list.length;
    else if (e.key === "Home") nextIdx = 0;
    else if (e.key === "End") nextIdx = list.length - 1;
    if (nextIdx >= 0) {
      e.preventDefault();
      focusDataNode("data-delegate-agent-id", "delegateAgentId", list[nextIdx].id);
    }
  };

  return (
    <section
      data-slot="delegate-board"
      data-visualization="delegate-board"
      ref={(el) => (boardRef = el)}
      class={cn(
        "@container rounded-xl border border-border/70 bg-card p-3 sm:p-4 text-foreground",
        props.class,
      )}
    >
      <div class="flex flex-wrap items-center justify-between gap-2 mb-2">
        <div>
          <h2 class="text-ui font-semibold text-foreground">{props.labels.title}</h2>
          <p class="text-ui-sm text-muted-foreground">
            {props.mode === "auto" ? props.labels.autoHint : props.labels.dragHint}
          </p>
        </div>
        <SegmentedControl
          size="sm"
          pill={false}
          ariaLabel={props.labels.title}
          value={props.mode}
          options={[
            { value: "manual", label: props.labels.modeManual },
            { value: "auto", label: props.labels.modeAuto },
          ]}
          onChange={(v) => {
            if (v === "auto") clearAllInteractions();
            props.onModeChange(v);
          }}
        />
      </div>

      <div class="grid items-start gap-3 @lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
        <div class="min-w-0 rounded-xl bg-muted/65 p-2">
          <div class="flex items-center justify-between text-ui-sm text-muted-foreground mb-2">
            <span>{props.labels.queueTitle}</span>
            <span class="tabular-nums">{props.queue.length}</span>
          </div>
          <Show
            when={props.queue.length > 0}
            fallback={
              <p class="text-ui-sm text-muted-foreground py-1">{props.labels.queueEmpty}</p>
            }
          >
            <div class="grid grid-cols-1 gap-1.5">
              <For each={props.queue}>
                {(task) => {
                  const isDraggingThis = () =>
                    props.mode === "manual" && (pointerDrag()?.taskId ?? dragId()) === task.id;
                  const isPicked = () => activeTaskId() === task.id;
                  const isSelectedStyle = () => isPicked() && !isDraggingThis();
                  return (
                    <div
                      draggable={props.mode === "manual" && !pointerDrag() ? "true" : "false"}
                      onDragStart={(e) => handleNativeDragStart(e, task)}
                      onDragEnd={handleNativeDragEnd}
                      class={`flex min-w-0 items-stretch rounded-lg border text-ui-sm transition-colors motion-reduce:transition-none ${
                        isDraggingThis()
                          ? "border-dashed border-primary/60 bg-muted text-muted-foreground opacity-50"
                          : isSelectedStyle()
                            ? "border-primary bg-primary text-primary-foreground"
                            : "border-border bg-card text-foreground"
                      } ${props.mode === "manual" ? "cursor-grab active:cursor-grabbing" : ""}`}
                    >
                      <Show when={props.mode === "manual"}>
                        <span
                          aria-hidden="true"
                          data-drag-handle=""
                          onPointerDown={(e) => handleHandlePointerDown(e, task)}
                          onPointerMove={handleHandlePointerMove}
                          onPointerUp={handleHandlePointerUp}
                          onPointerCancel={handleHandlePointerCancel}
                          onLostPointerCapture={handleHandlePointerCancel}
                          class={`inline-flex items-center justify-center px-2 touch-none select-none cursor-grab active:cursor-grabbing rounded-l-lg ${
                            isSelectedStyle()
                              ? "text-primary-foreground/80"
                              : "text-muted-foreground"
                          }`}
                        >
                          <svg
                            width="12"
                            height="16"
                            viewBox="0 0 12 16"
                            fill="currentColor"
                            aria-hidden="true"
                            class="shrink-0"
                          >
                            <circle cx="3.5" cy="3.5" r="1.25" />
                            <circle cx="8.5" cy="3.5" r="1.25" />
                            <circle cx="3.5" cy="8" r="1.25" />
                            <circle cx="8.5" cy="8" r="1.25" />
                            <circle cx="3.5" cy="12.5" r="1.25" />
                            <circle cx="8.5" cy="12.5" r="1.25" />
                          </svg>
                        </span>
                      </Show>
                      <Button
                        size="sm"
                        variant="ghost"
                        type="button"
                        data-delegate-task-id={task.id}
                        aria-pressed={isPicked() ? "true" : "false"}
                        onClick={() => handleTaskClick(task)}
                        onKeyDown={(e) => handleTaskKeyDown(e, task)}
                        class={`h-auto min-w-0 flex-1 flex-wrap justify-start gap-x-2 gap-y-0 py-1.5 text-left whitespace-normal outline-none focus-key:underline cursor-pointer ${
                          props.mode === "manual"
                            ? "pl-0.5 pr-2.5 rounded-r-lg"
                            : "px-2.5 rounded-lg"
                        }`}
                      >
                        <span class="min-w-0 [overflow-wrap:anywhere] font-medium">
                          {task.title}
                        </span>
                        <Show when={task.tag}>
                          <span class={isSelectedStyle() ? "opacity-80" : "text-muted-foreground"}>
                            {task.tag}
                          </span>
                        </Show>
                        <span
                          class={`tabular-nums ${isSelectedStyle() ? "opacity-90" : "text-muted-foreground"}`}
                        >
                          {task.durationMin}
                          {props.labels.minUnit}
                        </span>
                      </Button>
                    </div>
                  );
                }}
              </For>
            </div>
          </Show>
        </div>

        <div class="grid min-w-0 grid-cols-1 gap-1">
          <For each={props.agents}>
            {(agent) => {
              const isFree = () => agent.busyUntilMin <= props.nowMin;
              const isEarliest = () => earliestAgentId() === agent.id;
              const previewTask = () => {
                const current = activeTask();
                if (current && hoverAgentId() === agent.id) return current;
                if (props.mode === "auto" && isEarliest()) return props.queue[0] ?? null;
                return null;
              };
              const remaining = () => Math.max(0, agent.busyUntilMin - props.nowMin);
              const projectedEnd = () =>
                Math.max(props.nowMin, agent.busyUntilMin) + (previewTask()?.durationMin ?? 0);
              const isDropTarget = () => hoverAgentId() === agent.id && !!activeTask();

              return (
                <div
                  tabindex={activeTask() ? 0 : -1}
                  data-delegate-agent-id={agent.id}
                  data-drop-active={isDropTarget() ? "true" : undefined}
                  onFocus={() => {
                    if (selectedId() && !pointerDrag() && !dragId()) setHoverAgentId(agent.id);
                  }}
                  onBlur={(e) => {
                    if (
                      !e.currentTarget.contains(e.relatedTarget as Node | null) &&
                      !dragId() &&
                      !pointerDrag() &&
                      hoverAgentId() === agent.id
                    ) {
                      setHoverAgentId(null);
                    }
                  }}
                  onPointerEnter={() => {
                    if (selectedId() && !pointerDrag() && !dragId()) setHoverAgentId(agent.id);
                  }}
                  onPointerLeave={() => {
                    if (!dragId() && !pointerDrag() && hoverAgentId() === agent.id) {
                      setHoverAgentId(null);
                    }
                  }}
                  onDragOver={(e) => {
                    if (props.mode !== "manual" || pointerDrag()) return;
                    e.preventDefault();
                    if (e.dataTransfer) e.dataTransfer.dropEffect = "move";
                    if (hoverAgentId() !== agent.id) setHoverAgentId(agent.id);
                  }}
                  onDragLeave={(e) => {
                    if (
                      !e.currentTarget.contains(e.relatedTarget as Node | null) &&
                      hoverAgentId() === agent.id
                    ) {
                      setHoverAgentId(null);
                    }
                  }}
                  onDrop={(e) => {
                    if (props.mode !== "manual" || pointerDrag()) return;
                    e.preventDefault();
                    e.stopPropagation();
                    if (dragDropped) return;
                    const tid = dragId() ?? e.dataTransfer?.getData("text/plain") ?? null;
                    dragDropped = true;
                    assignTo(agent.id, tid);
                  }}
                  onClick={() => {
                    if (Date.now() < suppressClickUntil) return;
                    if (activeTask()) assignTo(agent.id);
                  }}
                  onKeyDown={(e) => handleAgentKeyDown(e, agent.id)}
                  class={`rounded-lg border p-2.5 flex flex-col gap-2 transition-colors motion-reduce:transition-none outline-none focus-key:underline focus-key:bg-muted ${
                    isDropTarget()
                      ? "border-primary bg-muted ring-2 ring-primary/35"
                      : isDragging()
                        ? "border-dashed border-primary/50 bg-card"
                        : isEarliest() && props.mode === "auto"
                          ? "border-primary/60 bg-card"
                          : "border-transparent bg-card hover:bg-muted/50"
                  } ${activeTask() ? "cursor-pointer" : ""}`}
                >
                  <div class="flex items-start justify-between gap-2">
                    <div class="min-w-0">
                      <div class="text-ui font-medium text-foreground truncate">{agent.name}</div>
                      <Show when={agent.role}>
                        <div class="text-ui-sm text-muted-foreground truncate">{agent.role}</div>
                      </Show>
                    </div>
                    <Show when={props.mode === "auto" && isEarliest()}>
                      <span class="shrink-0 rounded-lg bg-primary text-primary-foreground px-1.5 py-0.5 text-ui-sm font-medium">
                        {props.labels.nextUp}
                      </span>
                    </Show>
                  </div>

                  <div class="flex flex-wrap items-center justify-between gap-1 text-ui-sm tabular-nums">
                    <span
                      class={isFree() ? "text-success-text font-medium" : "text-muted-foreground"}
                    >
                      {isFree()
                        ? props.labels.freeNow
                        : `${props.labels.busyUntil} ${fmt(agent.busyUntilMin)}`}
                    </span>
                    <Show when={previewTask()}>
                      {(pt) => (
                        <span class="font-semibold text-foreground">
                          → {fmt(projectedEnd())} (+{pt().durationMin}
                          {props.labels.minUnit})
                        </span>
                      )}
                    </Show>
                  </div>

                  <div class="h-2 w-full rounded-lg bg-muted overflow-hidden flex">
                    <div
                      class="h-full bg-foreground/30 motion-safe:transition-[width,transform,opacity]"
                      style={{ width: `${Math.min(100, (remaining() / horizonMin()) * 100)}%` }}
                    />
                    <Show when={previewTask()}>
                      {(pt) => (
                        <div
                          class="h-full bg-primary motion-safe:transition-[width,transform,opacity]"
                          style={{
                            width: `${Math.min(100, (pt().durationMin / horizonMin()) * 100)}%`,
                          }}
                        />
                      )}
                    </Show>
                  </div>

                  <Show when={agent.activeTasks.length > 0}>
                    <div class="flex flex-wrap gap-1 pt-0.5">
                      <For each={agent.activeTasks}>
                        {(t) => (
                          <span class="inline-flex items-center gap-1 rounded-lg bg-muted border border-border px-1.5 py-0.5 text-ui-sm text-foreground">
                            <span class="truncate max-w-32">{t.title}</span>
                            <span class="text-muted-foreground tabular-nums">
                              {t.durationMin}
                              {props.labels.minUnit}
                            </span>
                            <Show when={props.onUnassign}>
                              <Button
                                size="sm"
                                variant="ghost"
                                type="button"
                                aria-label={`${props.labels.unassignAria} ${t.title}`}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  props.onUnassign?.(t.id, agent.id);
                                }}
                                class="hover:text-destructive-text"
                              >
                                ×
                              </Button>
                            </Show>
                          </span>
                        )}
                      </For>
                    </div>
                  </Show>
                </div>
              );
            }}
          </For>
        </div>
      </div>
      <Show when={pointerDragTask()}>
        {(task) => (
          <div
            aria-hidden="true"
            data-drag-ghost=""
            style={{
              transform: `translate3d(${pointerPos().x}px, ${pointerPos().y}px, 0) translate(-50%, ${
                pointerDrag()?.pointerType === "touch" ? "-125%" : "-110%"
              })`,
            }}
            class={`pointer-events-none fixed left-0 top-0 z-50 select-none flex items-center gap-2 rounded-lg border px-2.5 py-1.5 text-ui-sm shadow-lg transition-colors motion-reduce:transition-none ${
              hoverAgentId()
                ? "border-primary bg-primary text-primary-foreground ring-2 ring-primary/35"
                : "border-primary bg-card text-foreground ring-1 ring-primary/25"
            }`}
          >
            <span class="font-medium">{task().title}</span>
            <Show when={task().tag}>
              {(tag) => (
                <span class={hoverAgentId() ? "opacity-80" : "text-muted-foreground"}>{tag()}</span>
              )}
            </Show>
            <span class={`tabular-nums ${hoverAgentId() ? "opacity-90" : "text-muted-foreground"}`}>
              {task().durationMin}
              {props.labels.minUnit}
            </span>
          </div>
        )}
      </Show>
    </section>
  );
}
