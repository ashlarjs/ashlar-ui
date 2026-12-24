import { cn } from "../lib/utils";
import { createSignal, createMemo, Show, For } from "solid-js";

export interface ConfidenceDecision {
  id: string;
  label: string;
  score: number;
  category?: string;
  outcome?: "correct" | "error";
  detail?: string;
}

export interface ConfidenceGateLabels {
  title: string;
  thresholdLabel: string;
  humanReview: string;
  aiAuto: string;
  scoreUnit: string;
  errorRisk: string;
  empty: string;
  sliderAria: string;
}

export interface ConfidenceGateProps {
  decisions: ConfidenceDecision[];
  threshold: number;
  onThresholdChange: (threshold: number) => void;
  selectedId?: string | null;
  onSelectDecision?: (id: string) => void;
  labels: ConfidenceGateLabels;
  class?: string;
}

const clamp = (v: number) => Math.max(0, Math.min(100, Math.round(v)));
const TICKS = [0, 25, 50, 75, 100];

export function ConfidenceGate(props: ConfidenceGateProps) {
  const [localId, setLocalId] = createSignal<string | null>(null);
  let drag: { pointer: number; initial: number } | undefined;
  function end(e: PointerEvent | KeyboardEvent) {
    if (!drag || ("pointerId" in e && drag.pointer !== e.pointerId)) return;
    if (e.type !== "pointerup") props.onThresholdChange(drag.initial);
    drag = undefined;
    setDragging(false);
  }
  const [dragging, setDragging] = createSignal(false);
  let trackRef: HTMLDivElement | undefined;

  const threshold = createMemo(() => clamp(props.threshold));
  const activeId = createMemo(
    () => props.selectedId ?? localId() ?? props.decisions[0]?.id ?? null,
  );

  const select = (id: string) => {
    setLocalId(id);
    props.onSelectDecision?.(id);
  };

  const plotted = createMemo(() => {
    const sorted = [...props.decisions].sort((a, b) => a.score - b.score);
    const laneEnd = [-10, -10, -10, -10];
    return sorted.map((item) => {
      const score = clamp(item.score);
      let lane = 0;
      let bestGap = -Infinity;
      for (let i = 0; i < laneEnd.length; i++) {
        const gap = score - (laneEnd[i] ?? -10);
        if (gap >= 4.5) {
          lane = i;
          break;
        }
        if (gap > bestGap) {
          bestGap = gap;
          lane = i;
        }
      }
      laneEnd[lane] = score;
      return { item, score, lane, isAuto: score >= threshold() };
    });
  });

  const stats = createMemo(() => {
    let auto = 0;
    let human = 0;
    let autoErrors = 0;
    for (const p of plotted()) {
      if (p.isAuto) {
        auto++;
        if (p.item.outcome === "error") autoErrors++;
      } else {
        human++;
      }
    }
    return { auto, human, autoErrors };
  });

  const splitLists = createMemo(() => {
    const human = plotted()
      .filter((p) => !p.isAuto)
      .reverse();
    const auto = plotted().filter((p) => p.isAuto);
    return { human, auto };
  });

  const selected = createMemo(() => plotted().find((p) => p.item.id === activeId()) ?? null);

  const updateFromX = (clientX: number) => {
    const rect = trackRef?.getBoundingClientRect();
    if (!rect || rect.width <= 0) return;
    props.onThresholdChange(clamp(((clientX - rect.left) / rect.width) * 100));
  };

  const onSliderKey = (e: KeyboardEvent) => {
    const step = e.shiftKey ? 5 : 1;
    let next: number | null = null;
    if (e.key === "ArrowLeft" || e.key === "ArrowDown") next = threshold() - step;
    else if (e.key === "ArrowRight" || e.key === "ArrowUp") next = threshold() + step;
    else if (e.key === "PageDown") next = threshold() - 10;
    else if (e.key === "PageUp") next = threshold() + 10;
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = 100;
    if (next !== null) {
      e.preventDefault();
      props.onThresholdChange(clamp(next));
    }
  };

  return (
    <section
      data-slot="confidence-gate"
      data-visualization="confidence-gate"
      class={cn("rounded-lg border border-border bg-card p-3 sm:p-4 text-foreground", props.class)}
    >
      <div class="flex flex-wrap items-baseline justify-between gap-2 mb-3">
        <h2 class="text-ui font-semibold text-foreground">{props.labels.title}</h2>
        <div class="flex flex-wrap items-center gap-3 text-ui-sm tabular-nums">
          <span class="text-muted-foreground">
            {props.labels.humanReview}: <strong class="text-foreground">{stats().human}</strong>
          </span>
          <span class="text-success-text">
            {props.labels.aiAuto}: <strong>{stats().auto}</strong>
          </span>
          <Show when={stats().autoErrors > 0}>
            <span class="text-destructive-text">
              {props.labels.errorRisk}: <strong>{stats().autoErrors}</strong>
            </span>
          </Show>
        </div>
      </div>

      <Show
        when={props.decisions.length > 0}
        fallback={
          <p class="text-ui-sm text-muted-foreground py-6 text-center">{props.labels.empty}</p>
        }
      >
        <div
          ref={trackRef}
          class="relative h-28 rounded-lg border border-border bg-card select-none touch-none cursor-ew-resize overflow-hidden"
          onPointerDown={(e) => {
            if ((e.target as HTMLElement).closest("button[data-decision]")) return;
            if (drag || !e.isPrimary || e.button !== 0) return;
            drag = { pointer: e.pointerId, initial: threshold() };
            e.currentTarget
              .querySelector<HTMLElement>("[role=slider]")
              ?.focus({ preventScroll: true });
            e.currentTarget.setPointerCapture(e.pointerId);
            setDragging(true);
            updateFromX(e.clientX);
          }}
          onPointerMove={(e) => {
            if (dragging() && drag?.pointer === e.pointerId) updateFromX(e.clientX);
          }}
          onPointerUp={end}
          onLostPointerCapture={end}
          onKeyDown={(e) => {
            if (e.key === "Escape") end(e);
          }}
          onPointerCancel={end}
        >
          <div
            class="absolute inset-y-0 left-0 bg-muted pointer-events-none"
            style={{ width: `${threshold()}%` }}
          />
          <div class="absolute inset-x-2 top-1.5 flex justify-between text-ui-sm text-muted-foreground pointer-events-none">
            <span>{props.labels.humanReview}</span>
            <span class="text-success-text">{props.labels.aiAuto}</span>
          </div>
          <For each={TICKS}>
            {(tick) => (
              <div
                class="absolute inset-y-0 w-px bg-border/60 pointer-events-none"
                style={{ left: `${tick}%` }}
              />
            )}
          </For>
          <For each={plotted()}>
            {(entry) => {
              const isSelected = () => activeId() === entry.item.id;
              const isError = entry.item.outcome === "error";
              return (
                <button
                  type="button"
                  data-decision={entry.item.id}
                  aria-pressed={isSelected() ? "true" : "false"}
                  aria-label={`${entry.item.label} ${entry.score}${props.labels.scoreUnit}`}
                  class={`absolute -translate-x-1/2 -translate-y-1/2 w-3.5 h-3.5 rounded-full border motion-safe:transition-[scale,background-color,box-shadow] motion-safe:duration-150 hover:ring-4 hover:ring-foreground/8 focus-key:ring-4 focus-key:ring-foreground/12 outline-none focus-key:underline cursor-pointer ${
                    isError
                      ? "bg-card border-2 border-current text-destructive-text"
                      : entry.isAuto
                        ? "bg-primary border-primary"
                        : "bg-card border-2 border-foreground/60"
                  } ${isSelected() ? "scale-110 z-20" : "z-10"}`}
                  style={{ left: `${entry.score}%`, top: `${32 + entry.lane * 18}%` }}
                  onClick={() => select(entry.item.id)}
                />
              );
            }}
          </For>
          <div
            class="absolute inset-y-0 -translate-x-1/2 z-30 flex flex-col items-center"
            style={{ left: `${threshold()}%` }}
          >
            <div
              role="slider"
              tabindex={0}
              aria-label={props.labels.sliderAria}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={threshold()}
              onKeyDown={onSliderKey}
              class="mt-1 px-1.5 py-0.5 rounded-lg bg-primary text-primary-foreground text-ui-sm font-medium tabular-nums shadow-sm outline-none focus-key:underline"
            >
              {threshold()}
              {props.labels.scoreUnit}
            </div>
            <div class="w-0.5 flex-1 bg-primary pointer-events-none" />
          </div>
        </div>

        <div class="flex justify-between text-ui-sm text-muted-foreground tabular-nums px-0.5 mt-1 mb-3">
          <For each={TICKS}>
            {(tick) => (
              <span>
                {tick}
                {props.labels.scoreUnit}
              </span>
            )}
          </For>
        </div>

        <Show when={selected()}>
          {(sel) => (
            <div class="rounded-lg bg-muted/60 px-3 py-2 mb-3 flex flex-wrap items-center justify-between gap-2 text-ui-sm">
              <div class="min-w-0">
                <span class="font-medium text-foreground">{sel().item.label}</span>
                <Show when={sel().item.category}>
                  <span class="ml-2 text-muted-foreground">{sel().item.category}</span>
                </Show>
                <Show when={sel().item.detail}>
                  <p class="text-muted-foreground truncate">{sel().item.detail}</p>
                </Show>
              </div>
              <div class="flex items-center gap-2 shrink-0 tabular-nums">
                <span class="font-semibold text-foreground">
                  {sel().score}
                  {props.labels.scoreUnit}
                </span>
                <span
                  class={
                    sel().item.outcome === "error" && sel().isAuto
                      ? "text-destructive-text font-medium"
                      : sel().isAuto
                        ? "text-success-text font-medium"
                        : "text-muted-foreground"
                  }
                >
                  {sel().isAuto ? props.labels.aiAuto : props.labels.humanReview}
                </span>
              </div>
            </div>
          )}
        </Show>

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-2 text-ui-sm">
          <div class="rounded-lg border border-border bg-muted/50 p-2 max-h-28 overflow-y-auto space-y-1">
            <For each={splitLists().human}>
              {(entry) => (
                <button
                  type="button"
                  onClick={() => select(entry.item.id)}
                  aria-pressed={activeId() === entry.item.id ? "true" : "false"}
                  class={`w-full flex justify-between gap-2 px-1.5 py-0.5 rounded-lg text-left motion-safe:transition-colors motion-safe:duration-100 outline-none focus-key:underline ${activeId() === entry.item.id ? "bg-card" : "hover:bg-card/60"}`}
                >
                  <span class="truncate text-foreground">{entry.item.label}</span>
                  <span
                    class={`tabular-nums shrink-0 ${entry.item.outcome === "error" ? "text-destructive-text" : "text-muted-foreground"}`}
                  >
                    {entry.score}
                    {props.labels.scoreUnit}
                  </span>
                </button>
              )}
            </For>
          </div>
          <div class="rounded-lg border border-border bg-card p-2 max-h-28 overflow-y-auto space-y-1">
            <For each={splitLists().auto}>
              {(entry) => (
                <button
                  type="button"
                  onClick={() => select(entry.item.id)}
                  aria-pressed={activeId() === entry.item.id ? "true" : "false"}
                  class={`w-full flex justify-between gap-2 px-1.5 py-0.5 rounded-lg text-left motion-safe:transition-colors motion-safe:duration-100 outline-none focus-key:underline ${activeId() === entry.item.id ? "bg-muted" : "hover:bg-muted/60"}`}
                >
                  <span class="truncate text-foreground">{entry.item.label}</span>
                  <span
                    class={`tabular-nums shrink-0 ${entry.item.outcome === "error" ? "text-destructive-text font-medium" : "text-success-text"}`}
                  >
                    {entry.score}
                    {props.labels.scoreUnit}
                  </span>
                </button>
              )}
            </For>
          </div>
        </div>
      </Show>
    </section>
  );
}
