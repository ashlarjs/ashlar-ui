import { cn } from "../lib/utils";
import { Button } from "./button";
import { createSignal, createMemo, Show, For } from "solid-js";

export type RunPriority = "high" | "normal" | "low";

export interface RunSession {
  id: string;
  dayLabel: string;
  slotLabel: string;
  capacity: number;
}

export interface RunTask {
  id: string;
  title: string;
  units: number;
  priority?: RunPriority;
}

export interface ScheduledRunsLabels {
  title: string;
  unit: string;
  freeLabel: string;
  fullLabel: string;
  splitsLabel: string;
  overflowTitle: string;
  emptySession: string;
  removeAria: string;
  closeAria: string;
}

export interface ScheduledRunsProps {
  sessions: RunSession[];
  tasks: RunTask[];
  selectedTaskId?: string | null;
  onSelectTask?: (taskId: string | null) => void;
  onRemoveTask?: (taskId: string) => void;
  labels: ScheduledRunsLabels;
  class?: string;
}

interface PlacedSegment {
  taskId: string;
  title: string;
  units: number;
  totalUnits: number;
  priority: RunPriority;
  part: number;
  parts: number;
  sessionLabel: string;
}

const PRIORITY_RANK: Record<RunPriority, number> = { high: 0, normal: 1, low: 2 };

export function ScheduledRuns(props: ScheduledRunsProps) {
  const [localTaskId, setLocalTaskId] = createSignal<string | null>(null);
  const activeTaskId = createMemo(() =>
    props.selectedTaskId !== undefined ? props.selectedTaskId : localTaskId(),
  );

  const toggleSelect = (taskId: string | null) => {
    const next = taskId && activeTaskId() === taskId ? null : taskId;
    setLocalTaskId(next);
    props.onSelectTask?.(next);
  };

  const schedule = createMemo(() => {
    const slots = props.sessions.map((session) => ({
      session,
      used: 0,
      segments: [] as PlacedSegment[],
    }));
    const ordered = [...props.tasks].sort(
      (a, b) => PRIORITY_RANK[a.priority ?? "normal"] - PRIORITY_RANK[b.priority ?? "normal"],
    );
    const overflow: { taskId: string; title: string; remaining: number }[] = [];

    for (const task of ordered) {
      const total = Math.max(1, Math.round(task.units));
      const priority = task.priority ?? "normal";
      const wholeSlot = slots.find((s) => s.session.capacity - s.used >= total);
      if (wholeSlot) {
        wholeSlot.used += total;
        wholeSlot.segments.push({
          taskId: task.id,
          title: task.title,
          units: total,
          totalUnits: total,
          priority,
          part: 1,
          parts: 1,
          sessionLabel: `${wholeSlot.session.dayLabel} ${wholeSlot.session.slotLabel}`,
        });
        continue;
      }
      let left = total;
      for (const s of slots) {
        if (left <= 0) break;
        const avail = s.session.capacity - s.used;
        if (avail <= 0) continue;
        const take = Math.min(left, avail);
        s.used += take;
        s.segments.push({
          taskId: task.id,
          title: task.title,
          units: take,
          totalUnits: total,
          priority,
          part: 1,
          parts: 1,
          sessionLabel: `${s.session.dayLabel} ${s.session.slotLabel}`,
        });
        left -= take;
      }
      if (left > 0) overflow.push({ taskId: task.id, title: task.title, remaining: left });
    }

    const partCounts = new Map<string, number>();
    for (const s of slots) {
      for (const seg of s.segments)
        partCounts.set(seg.taskId, (partCounts.get(seg.taskId) ?? 0) + 1);
    }
    const seen = new Map<string, number>();
    let totalUsed = 0;
    let totalCapacity = 0;
    for (const s of slots) {
      totalUsed += s.used;
      totalCapacity += s.session.capacity;
      for (const seg of s.segments) {
        const idx = (seen.get(seg.taskId) ?? 0) + 1;
        seen.set(seg.taskId, idx);
        seg.part = idx;
        seg.parts = partCounts.get(seg.taskId) ?? 1;
      }
    }
    let splitTasks = 0;
    for (const count of partCounts.values()) if (count > 1) splitTasks++;
    return { slots, overflow, totalUsed, totalCapacity, splitTasks };
  });

  const selectedSegments = createMemo(() => {
    const id = activeTaskId();
    if (!id) return [];
    return schedule().slots.flatMap((s) => s.segments.filter((seg) => seg.taskId === id));
  });

  return (
    <section
      data-slot="scheduled-runs"
      data-visualization=""
      class={cn(
        "rounded-xl border border-border/60 bg-card shadow-sm p-3 sm:p-4 text-foreground",
        props.class,
      )}
    >
      <div class="flex flex-wrap items-baseline justify-between gap-2 mb-3">
        <h2 class="text-ui font-semibold text-foreground">{props.labels.title}</h2>
        <div class="flex flex-wrap items-center gap-3 text-ui-sm tabular-nums">
          <span class="text-muted-foreground">
            <strong class="text-foreground">{schedule().totalUsed}</strong> /{" "}
            {schedule().totalCapacity}
            {props.labels.unit}
          </span>
          <span class="text-muted-foreground">
            {props.labels.splitsLabel}:{" "}
            <strong class="text-foreground">{schedule().splitTasks}</strong>
          </span>
          <Show when={schedule().overflow.length > 0}>
            <span class="text-destructive-text font-medium">
              {props.labels.overflowTitle}: {schedule().overflow.length}
            </span>
          </Show>
        </div>
      </div>

      <Show when={selectedSegments().length > 0}>
        <div class="rounded-lg border border-border bg-muted px-3 py-2 mb-3 flex flex-wrap items-center justify-between gap-2 text-ui-sm">
          <div class="flex flex-wrap items-center gap-2 min-w-0">
            <span class="font-semibold text-foreground">{selectedSegments()[0]?.title}</span>
            <span class="text-muted-foreground tabular-nums">
              ({selectedSegments()[0]?.totalUnits}
              {props.labels.unit})
            </span>
            <span class="text-muted-foreground tabular-nums">
              {selectedSegments()
                .map((s) => `${s.sessionLabel} ${s.units}${props.labels.unit}`)
                .join(" → ")}
            </span>
          </div>
          <div class="flex items-center gap-2 shrink-0">
            <Show when={props.onRemoveTask && activeTaskId()}>
              <Button
                size="sm"
                variant="ghost"
                type="button"
                onClick={() => {
                  const id = activeTaskId();
                  if (id) {
                    props.onRemoveTask?.(id);
                    toggleSelect(null);
                  }
                }}
                class="text-destructive-text"
              >
                {props.labels.removeAria}
              </Button>
            </Show>
            <Button
              size="sm"
              variant="ghost"
              type="button"
              aria-label={props.labels.closeAria}
              onClick={() => toggleSelect(null)}
            >
              ×
            </Button>
          </div>
        </div>
      </Show>

      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
        <For each={schedule().slots}>
          {(slot) => {
            const rem = () => Math.max(0, slot.session.capacity - slot.used);
            return (
              <div class="rounded-lg border border-border bg-card p-2.5 flex flex-col gap-2">
                <div class="flex items-baseline justify-between gap-1">
                  <div class="min-w-0">
                    <div class="text-ui font-medium text-foreground truncate">
                      {slot.session.dayLabel}
                    </div>
                    <div class="text-ui-sm text-muted-foreground truncate">
                      {slot.session.slotLabel}
                    </div>
                  </div>
                  <span class="text-ui-sm tabular-nums text-muted-foreground shrink-0">
                    {slot.used}/{slot.session.capacity}
                    {props.labels.unit}
                  </span>
                </div>

                <div class="h-2.5 w-full rounded-lg bg-muted overflow-hidden flex gap-px">
                  <For each={slot.segments}>
                    {(seg) => {
                      const isSel = () => activeTaskId() === seg.taskId;
                      const isDim = () => !!activeTaskId() && !isSel();
                      return (
                        <div
                          class={`h-full transition-opacity ${isSel() ? "bg-primary" : seg.parts > 1 ? "bg-primary/65" : "bg-foreground/35"} ${isDim() ? "opacity-30" : "opacity-100"}`}
                          style={{
                            width: `${(seg.units / Math.max(1, slot.session.capacity)) * 100}%`,
                          }}
                        />
                      );
                    }}
                  </For>
                </div>

                <div class="flex-1 space-y-1">
                  <Show
                    when={slot.segments.length > 0}
                    fallback={
                      <p class="text-ui-sm text-muted-foreground py-1">
                        {props.labels.emptySession}
                      </p>
                    }
                  >
                    <For each={slot.segments}>
                      {(seg) => {
                        const isSel = () => activeTaskId() === seg.taskId;
                        return (
                          <button
                            type="button"
                            aria-pressed={isSel() ? "true" : "false"}
                            onClick={() => toggleSelect(seg.taskId)}
                            class={`w-full flex items-center justify-between gap-1.5 rounded-lg border px-2 py-1 text-ui-sm text-left outline-none focus-key:underline ${
                              seg.parts > 1 ? "border-dashed" : "border-solid"
                            } ${isSel() ? "border-primary bg-primary text-primary-foreground" : "border-border bg-muted/60 text-foreground hover:bg-muted"}`}
                          >
                            <span class="truncate">{seg.title}</span>
                            <span
                              class={`shrink-0 tabular-nums ${isSel() ? "opacity-90" : "text-muted-foreground"}`}
                            >
                              <Show when={seg.parts > 1}>
                                <span class="mr-1">
                                  {seg.part}/{seg.parts}
                                </span>
                              </Show>
                              {seg.units}
                              {props.labels.unit}
                            </span>
                          </button>
                        );
                      }}
                    </For>
                  </Show>
                </div>

                <div
                  class={`text-ui-sm tabular-nums ${rem() === 0 ? "text-success-text font-medium" : "text-muted-foreground"}`}
                >
                  {rem() === 0
                    ? props.labels.fullLabel
                    : `${rem()}${props.labels.unit} ${props.labels.freeLabel}`}
                </div>
              </div>
            );
          }}
        </For>
      </div>

      <Show when={schedule().overflow.length > 0}>
        <div class="mt-3 rounded-lg border border-border bg-muted px-3 py-2 text-ui-sm text-destructive-text flex flex-wrap gap-x-3 gap-y-1 tabular-nums">
          <span class="font-medium">{props.labels.overflowTitle}:</span>
          <For each={schedule().overflow}>
            {(o) => (
              <span>
                {o.title} (+{o.remaining}
                {props.labels.unit})
              </span>
            )}
          </For>
        </div>
      </Show>
    </section>
  );
}
