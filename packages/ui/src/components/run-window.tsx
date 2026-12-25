import { cn } from "../lib/utils";
import { createMemo, createSignal, For } from "solid-js";

export interface RunWindowRange {
  startMinute: number;
  endMinute: number;
}

export interface RunWindowLabels {
  activeNow?: string;
  outsideWindow?: string;
  now?: string;
  startsIn?: string;
  endsIn?: string;
  moveWindow?: string;
  resizeStart?: string;
  resizeEnd?: string;
}

export interface RunWindowProps {
  agentName: string;
  value: RunWindowRange;
  nowMinute: number;
  pixelMark?: readonly string[];
  stepMinutes?: number;
  minDurationMinutes?: number;
  onChange: (next: RunWindowRange) => void;
  labels?: RunWindowLabels;
  class?: string;
}

const DEFAULTS: Required<RunWindowLabels> = {
  activeNow: "Active now",
  outsideWindow: "Outside window",
  now: "Now",
  startsIn: "Starts in",
  endsIn: "Ends in",
  moveWindow: "Move run window",
  resizeStart: "Adjust start time",
  resizeEnd: "Adjust end time",
};

const DEFAULT_MARK = ["..111..", ".11111.", "1101011", "1111111", ".10001.", "..111..", ".1...1."];
const HOURS = Array.from({ length: 25 }, (_, i) => i);
const MAJOR = [0, 6, 12, 18, 24];

const clamp = (v: number, lo: number, hi: number): number => Math.max(lo, Math.min(hi, v));
const fmtTime = (m: number): string => {
  const c = clamp(Math.round(m), 0, 1440);
  return `${String(Math.floor(c / 60)).padStart(2, "0")}:${String(c % 60).padStart(2, "0")}`;
};
const fmtDur = (m: number): string => {
  const r = Math.max(0, Math.round(m));
  const h = Math.floor(r / 60),
    mm = r % 60;
  return h > 0 && mm > 0 ? `${h}h ${mm}m` : h > 0 ? `${h}h` : `${mm}m`;
};

type DragMode = "move" | "start" | "end";

export function RunWindow(props: RunWindowProps) {
  const t = createMemo(() => ({ ...DEFAULTS, ...props.labels }));
  const step = createMemo(() => Math.max(5, props.stepMinutes ?? 15));
  const minDur = createMemo(() => Math.max(step(), props.minDurationMinutes ?? 30));
  const [mode, setMode] = createSignal<DragMode | null>(null);
  let rulerEl: HTMLDivElement | undefined;
  let drag: {
    pointer: number;
    mode: DragMode;
    x0: number;
    s0: number;
    e0: number;
    w: number;
  } | null = null;

  const pixels = createMemo(() => {
    const grid = props.pixelMark && props.pixelMark.length > 0 ? props.pixelMark : DEFAULT_MARK;
    const cols = Math.max(1, ...grid.map((r) => r.length));
    const cells: { x: number; y: number }[] = [];
    grid.forEach((row, y) => {
      for (let x = 0; x < row.length; x++) {
        const ch = row[x];
        if (ch && ch !== "." && ch !== "0" && ch !== " ") cells.push({ x, y });
      }
    });
    return { cols, rows: grid.length, cells };
  });

  const now = createMemo(() => clamp(props.nowMinute, 0, 1440));
  const active = createMemo(
    () => now() >= props.value.startMinute && now() < props.value.endMinute,
  );
  const until = createMemo(() =>
    active()
      ? props.value.endMinute - now()
      : now() < props.value.startMinute
        ? props.value.startMinute - now()
        : 1440 - now() + props.value.startMinute,
  );

  const emit = (ns: number, ne: number) => {
    if (ns !== props.value.startMinute || ne !== props.value.endMinute)
      props.onChange({ startMinute: ns, endMinute: ne });
  };

  const applyDelta = (m: DragMode, s0: number, e0: number, dMin: number) => {
    const md = minDur();
    dMin = Math.round(dMin / step()) * step();
    if (m === "move") {
      const span = e0 - s0;
      const ns = clamp(s0 + dMin, 0, 1440 - span);
      emit(ns, ns + span);
    } else if (m === "start") {
      emit(clamp(s0 + dMin, 0, e0 - md), e0);
    } else {
      emit(s0, clamp(e0 + dMin, s0 + md, 1440));
    }
  };

  const startDrag = (m: DragMode, e: PointerEvent & { currentTarget: HTMLElement }) => {
    e.stopPropagation();
    if (drag || !e.isPrimary || e.button !== 0) return;
    e.currentTarget.focus({ preventScroll: true });
    const w = Math.max(1, rulerEl?.getBoundingClientRect().width ?? 1);
    e.currentTarget.setPointerCapture(e.pointerId);
    drag = {
      pointer: e.pointerId,
      mode: m,
      x0: e.clientX,
      s0: props.value.startMinute,
      e0: props.value.endMinute,
      w,
    };
    setMode(m);
  };

  const onMove = (e: PointerEvent) => {
    if (!drag || e.pointerId !== drag.pointer) return;
    e.stopPropagation();
    applyDelta(drag.mode, drag.s0, drag.e0, ((e.clientX - drag.x0) / drag.w) * 1440);
  };

  const endDrag = (e: PointerEvent | KeyboardEvent) => {
    if (!drag || ("pointerId" in e && e.pointerId !== drag.pointer)) return;
    if (e.type !== "pointerup") emit(drag.s0, drag.e0);
    drag = null;
    setMode(null);
  };

  const onKey = (m: DragMode, e: KeyboardEvent) => {
    e.stopPropagation();
    if (e.key === "Escape") {
      endDrag(e);
      return;
    }
    const d = e.shiftKey ? 60 : step();
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      applyDelta(m, props.value.startMinute, props.value.endMinute, -d);
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      applyDelta(m, props.value.startMinute, props.value.endMinute, d);
    }
  };

  const Mark = (p: { size: string }) => (
    <svg
      viewBox={`0 0 ${pixels().cols} ${pixels().rows}`}
      shape-rendering="crispEdges"
      class={p.size}
      aria-hidden="true"
    >
      <For each={pixels().cells}>
        {(c) => <rect x={c.x} y={c.y} width="1" height="1" fill="currentColor" />}
      </For>
    </svg>
  );

  return (
    <section
      data-slot="run-window"
      data-visualization="run-window"
      class={cn("rounded-lg border border-border bg-card p-4 text-foreground", props.class)}
    >
      <div class="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-border">
        <div class="flex items-center gap-2">
          <span class="inline-flex h-6 w-6 items-center justify-center rounded-lg bg-muted text-foreground">
            <Mark size="h-3.5 w-3.5" />
          </span>
          <h2 class="text-ui font-medium">{props.agentName}</h2>
        </div>
        <div class="flex flex-wrap items-center gap-x-3 gap-y-0.5 text-ui-sm tabular-nums">
          <span class="font-medium text-foreground">
            {fmtTime(props.value.startMinute)}–{fmtTime(props.value.endMinute)} (
            {fmtDur(props.value.endMinute - props.value.startMinute)})
          </span>
          <span class={active() ? "text-success-text font-medium" : "text-muted-foreground"}>
            {active() ? t().activeNow : t().outsideWindow}
          </span>
        </div>
      </div>
      <div class="mt-3">
        <div ref={rulerEl} class="relative h-12 w-full rounded-lg bg-muted/70 select-none">
          <For each={HOURS}>
            {(h) => (
              <div
                style={{ left: `${(h / 24) * 100}%` }}
                aria-hidden="true"
                class={`pointer-events-none absolute bottom-0 w-px bg-border ${h % 6 === 0 ? "h-3" : "h-1.5"}`}
              />
            )}
          </For>
          <div
            style={{
              left: `${(props.value.startMinute / 1440) * 100}%`,
              width: `${Math.max(3, ((props.value.endMinute - props.value.startMinute) / 1440) * 100)}%`,
            }}
            class="absolute @container top-1.5 bottom-2 flex items-center justify-between rounded-lg bg-chart-3/15 text-foreground shadow-sm"
          >
            <div
              role="slider"
              tabindex={0}
              aria-label={t().moveWindow}
              aria-valuemin={0}
              aria-valuemax={1440 - (props.value.endMinute - props.value.startMinute)}
              aria-valuenow={props.value.startMinute}
              aria-valuetext={`${fmtTime(props.value.startMinute)} to ${fmtTime(props.value.endMinute)}`}
              onPointerDown={(e) => startDrag("move", e)}
              onPointerMove={onMove}
              onPointerUp={endDrag}
              onPointerCancel={endDrag}
              onLostPointerCapture={endDrag}
              onKeyDown={(e) => onKey("move", e)}
              class={`absolute inset-0 flex items-center justify-center rounded-lg touch-none outline-none focus-key:underline ${mode() === "move" ? "cursor-grabbing" : "cursor-grab"}`}
            >
              <div class="flex min-w-0 items-center gap-1.5 overflow-hidden px-1 pointer-events-none">
                <Mark size="h-3.5 w-3.5 shrink-0" />
                <span class="hidden @[9rem]:block truncate text-ui-sm tabular-nums">
                  {fmtTime(props.value.startMinute)}–{fmtTime(props.value.endMinute)}
                </span>
              </div>
            </div>
            <div
              role="slider"
              tabindex={0}
              aria-label={t().resizeStart}
              aria-valuemin={0}
              aria-valuemax={props.value.endMinute - minDur()}
              aria-valuenow={props.value.startMinute}
              aria-valuetext={fmtTime(props.value.startMinute)}
              onPointerDown={(e) => startDrag("start", e)}
              onPointerMove={onMove}
              onPointerUp={endDrag}
              onPointerCancel={endDrag}
              onLostPointerCapture={endDrag}
              onKeyDown={(e) => onKey("start", e)}
              class="relative flex h-full w-5 max-w-[33%] shrink-0 cursor-ew-resize touch-none items-center justify-center rounded-lg outline-none focus-key:bg-foreground/15"
            >
              <span class="h-3 w-0.5 rounded-full bg-current" />
            </div>
            <div
              role="slider"
              tabindex={0}
              aria-label={t().resizeEnd}
              aria-valuemin={props.value.startMinute + minDur()}
              aria-valuemax={1440}
              aria-valuenow={props.value.endMinute}
              aria-valuetext={fmtTime(props.value.endMinute)}
              onPointerDown={(e) => startDrag("end", e)}
              onPointerMove={onMove}
              onPointerUp={endDrag}
              onPointerCancel={endDrag}
              onLostPointerCapture={endDrag}
              onKeyDown={(e) => onKey("end", e)}
              class="relative flex h-full w-5 max-w-[33%] shrink-0 cursor-ew-resize touch-none items-center justify-center rounded-lg outline-none focus-key:bg-foreground/15"
            >
              <span class="h-3 w-0.5 rounded-full bg-current" />
            </div>
          </div>
          <div
            style={{ left: `${(now() / 1440) * 100}%` }}
            aria-hidden="true"
            class="pointer-events-none absolute top-0 bottom-0 -translate-x-1/2 flex flex-col items-center text-muted-foreground"
          >
            <span class="h-1.5 w-1.5 rounded-lg bg-current" />
            <span class="w-px flex-1 bg-current" />
          </div>
        </div>
        <div class="mt-1 flex justify-between text-ui-sm text-muted-foreground tabular-nums">
          <For each={MAJOR}>{(h) => <span>{fmtTime(h * 60)}</span>}</For>
        </div>
      </div>
      <div class="mt-2.5 flex flex-wrap items-center justify-between gap-2 text-ui-sm text-muted-foreground tabular-nums">
        <span class="text-muted-foreground">
          {t().now} {fmtTime(now())}
        </span>
        <span>
          {active() ? t().endsIn : t().startsIn} {fmtDur(until())}
        </span>
      </div>
    </section>
  );
}
