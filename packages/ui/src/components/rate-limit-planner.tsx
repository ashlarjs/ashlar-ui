import { cn } from "../lib/utils";
import { Button } from "./button";
import { createMemo, createSignal, For, Show } from "solid-js";

export interface ScheduledRun {
  id: string;
  name: string;
  startMinute: number;
  durationMinutes: number;
  ratePerMin: number;
}

export interface RateLimitPlannerLabels {
  title?: string;
  spreadOut?: string;
  peak?: string;
  limit?: string;
  unit?: string;
  overflow?: string;
  underLimit?: string;
  dragHint?: string;
  empty?: string;
}

export interface RateLimitPlannerProps {
  runs: readonly ScheduledRun[];
  limit: number;
  stepMinutes?: number;
  onChange: (runs: ScheduledRun[]) => void;
  labels?: RateLimitPlannerLabels;
  class?: string;
}

const DEFAULTS: Required<RateLimitPlannerLabels> = {
  title: "Rate limit planner",
  spreadOut: "Spread out",
  peak: "Peak",
  limit: "Limit",
  unit: "req/m",
  overflow: "over limit",
  underLimit: "Under limit",
  dragHint: "Drag rows or use arrow keys to shift start time",
  empty: "No scheduled agent runs.",
};

const SLOTS = 96;
const SLOT_MIN = 15;
const TICKS = [0, 360, 720, 1080, 1440];
let uid = 0;

const fmtTime = (m: number): string => {
  const c = Math.max(0, Math.min(1440, Math.round(m)));
  const h = Math.floor(c / 60);
  const mm = c % 60;
  return `${String(h).padStart(2, "0")}:${String(mm).padStart(2, "0")}`;
};

const spreadRuns = (runs: readonly ScheduledRun[], limit: number, step: number): ScheduledRun[] => {
  const stepSlots = Math.max(1, Math.round(step / SLOT_MIN));
  const order = runs
    .map((r, i) => ({ r, i }))
    .sort((a, b) => b.r.ratePerMin * b.r.durationMinutes - a.r.ratePerMin * a.r.durationMinutes);
  const load = new Array<number>(SLOTS).fill(0);
  const out = runs.map((r) => ({ ...r }));
  for (const { r, i } of order) {
    const dur = Math.max(1, Math.min(SLOTS, Math.ceil(r.durationMinutes / SLOT_MIN)));
    let best = 0;
    let bestScore: [number, number, number] = [Infinity, Infinity, Infinity];
    for (let s = 0; s <= SLOTS - dur; s += stepSlots) {
      let ov = 0,
        pk = 0,
        en = 0;
      for (let k = s; k < s + dur; k++) {
        const v = (load[k] ?? 0) + r.ratePerMin;
        if (v > limit) ov += v - limit;
        if (v > pk) pk = v;
        en += v * v;
      }
      if (
        ov < bestScore[0] ||
        (ov === bestScore[0] && (pk < bestScore[1] || (pk === bestScore[1] && en < bestScore[2])))
      ) {
        bestScore = [ov, pk, en];
        best = s;
      }
    }
    for (let k = best; k < best + dur; k++) load[k] = (load[k] ?? 0) + r.ratePerMin;
    const item = out[i];
    if (item) item.startMinute = Math.min(1440 - item.durationMinutes, best * SLOT_MIN);
  }
  return out;
};

export function RateLimitPlanner(props: RateLimitPlannerProps) {
  const idBase = `rlp-${++uid}`;
  const t = createMemo(() => ({ ...DEFAULTS, ...props.labels }));
  const step = createMemo(() => Math.max(5, props.stepMinutes ?? 15));
  const [dragId, setDragId] = createSignal<string | null>(null);
  let drag: { pointer: number; id: string; x0: number; start0: number; width: number } | null =
    null;

  const profile = createMemo(() => {
    const slots = new Array<number>(SLOTS).fill(0);
    for (const r of props.runs) {
      const a = Math.max(0, Math.floor(r.startMinute / SLOT_MIN));
      const b = Math.min(SLOTS, Math.ceil((r.startMinute + r.durationMinutes) / SLOT_MIN));
      for (let k = a; k < b; k++) slots[k] = (slots[k] ?? 0) + r.ratePerMin;
    }
    const peak = Math.max(0, ...slots);
    const overflowSlots = slots.filter((v) => v > props.limit).length;
    const maxY = Math.max(props.limit * 1.25, peak * 1.12, 10);
    const W = 720,
      top = 12,
      bot = 118,
      span = bot - top;
    const yOf = (v: number) => bot - (v / maxY) * span;
    const limitY = yOf(props.limit);
    const segs: string[] = [];
    for (let i = 0; i < SLOTS; i++) {
      const x0 = (i / SLOTS) * W,
        x1 = ((i + 1) / SLOTS) * W,
        y = yOf(slots[i] ?? 0);
      segs.push(i === 0 ? `M ${x0} ${y} L ${x1} ${y}` : `L ${x0} ${y} L ${x1} ${y}`);
    }
    const line = segs.join(" ");
    const area = `${line} L ${W} ${bot} L 0 ${bot} Z`;
    const runOver = new Set<string>();
    for (const r of props.runs) {
      const a = Math.max(0, Math.floor(r.startMinute / SLOT_MIN));
      const b = Math.min(SLOTS, Math.ceil((r.startMinute + r.durationMinutes) / SLOT_MIN));
      for (let k = a; k < b; k++)
        if ((slots[k] ?? 0) > props.limit) {
          runOver.add(r.id);
          break;
        }
    }
    return { peak, overflowMin: overflowSlots * SLOT_MIN, limitY, line, area, runOver };
  });

  const moveRun = (id: string, nextStart: number) => {
    const s = step();
    props.onChange(
      props.runs.map((r) => {
        if (r.id !== id) return r;
        const snapped = Math.round(nextStart / s) * s;
        return { ...r, startMinute: Math.max(0, Math.min(1440 - r.durationMinutes, snapped)) };
      }),
    );
  };

  const onDown = (r: ScheduledRun, e: PointerEvent & { currentTarget: HTMLElement }) => {
    const track = e.currentTarget.parentElement;
    if (!track || drag || !e.isPrimary || e.button !== 0) return;
    e.currentTarget.focus({ preventScroll: true });
    e.currentTarget.setPointerCapture(e.pointerId);
    drag = {
      pointer: e.pointerId,
      id: r.id,
      x0: e.clientX,
      start0: r.startMinute,
      width: Math.max(1, track.getBoundingClientRect().width),
    };
    setDragId(r.id);
  };

  const onMove = (e: PointerEvent) => {
    if (!drag || e.pointerId !== drag.pointer) return;
    moveRun(drag.id, drag.start0 + ((e.clientX - drag.x0) / drag.width) * 1440);
  };

  const onEnd = (e: PointerEvent | KeyboardEvent) => {
    if (!drag || ("pointerId" in e && drag.pointer !== e.pointerId)) return;
    const { id, start0 } = drag;
    if (e.type !== "pointerup")
      props.onChange(props.runs.map((r) => (r.id === id ? { ...r, startMinute: start0 } : r)));
    drag = null;
    setDragId(null);
  };

  const onKey = (r: ScheduledRun, e: KeyboardEvent) => {
    if (e.key === "Escape") {
      onEnd(e);
      return;
    }
    const delta = e.shiftKey ? 60 : step();
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      moveRun(r.id, r.startMinute - delta);
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      moveRun(r.id, r.startMinute + delta);
    } else if (e.key === "Home") {
      e.preventDefault();
      moveRun(r.id, 0);
    } else if (e.key === "End") {
      e.preventDefault();
      moveRun(r.id, 1440 - r.durationMinutes);
    }
  };

  return (
    <section
      data-slot="rate-limit-planner"
      data-visualization="rate-limit-planner"
      class={cn("rounded-lg border border-border bg-card p-4 text-foreground", props.class)}
    >
      <div class="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-border">
        <div class="flex flex-wrap items-baseline gap-x-3 gap-y-0.5">
          <h2 class="text-ui font-medium">{t().title}</h2>
          <span
            class={`text-ui-sm tabular-nums ${profile().peak > props.limit ? "text-destructive-text font-medium" : "text-success-text"}`}
          >
            {t().peak} {profile().peak} / {props.limit} {t().unit}
            <Show when={profile().overflowMin > 0} fallback={` · ${t().underLimit}`}>
              {` · ${profile().overflowMin}m ${t().overflow}`}
            </Show>
          </span>
        </div>
        <Button
          size="sm"
          variant="outline"
          type="button"
          onClick={() => props.onChange(spreadRuns(props.runs, props.limit, step()))}
          class={`rounded-lg px-3 py-1 text-ui-sm outline-none focus-key:underline ${profile().peak > props.limit ? "bg-primary text-primary-foreground" : "border border-border bg-muted text-foreground"}`}
        >
          {t().spreadOut}
        </Button>
      </div>
      <div class="mt-3 rounded-lg border border-border bg-muted p-2">
        <svg
          viewBox="0 0 720 124"
          class="h-28 w-full block"
          preserveAspectRatio="none"
          role="img"
          aria-label={`${t().title}: ${t().peak} ${profile().peak} / ${props.limit} ${t().unit}`}
        >
          <defs>
            <pattern
              id={`${idBase}-h`}
              width="7"
              height="7"
              patternUnits="userSpaceOnUse"
              patternTransform="rotate(45)"
            >
              <line
                x1="0"
                y1="0"
                x2="0"
                y2="7"
                stroke="currentColor"
                stroke-width="2"
                class="text-destructive-text"
              />
            </pattern>
            <clipPath id={`${idBase}-c`}>
              <rect x="0" y="0" width="720" height={profile().limitY} />
            </clipPath>
          </defs>
          <For each={[0.25, 0.5, 0.75]}>
            {(q) => (
              <line
                x1={q * 720}
                y1="6"
                x2={q * 720}
                y2="118"
                stroke="currentColor"
                stroke-width="1"
                class="text-border"
              />
            )}
          </For>
          <path d={profile().area} fill="currentColor" class="text-foreground opacity-10" />
          <path d={profile().area} fill={`url(#${idBase}-h)`} clip-path={`url(#${idBase}-c)`} />
          <line
            x1="0"
            y1={profile().limitY}
            x2="720"
            y2={profile().limitY}
            stroke="currentColor"
            stroke-dasharray="4 3"
            stroke-width="1.25"
            class="text-destructive-text opacity-80"
          />
          <path
            d={profile().line}
            fill="none"
            stroke="currentColor"
            stroke-width="1.75"
            class="text-foreground"
          />
          <path
            d={profile().line}
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            clip-path={`url(#${idBase}-c)`}
            class="text-destructive-text"
          />
        </svg>
        <div class="mt-1 flex justify-between text-ui-sm text-muted-foreground tabular-nums">
          <For each={TICKS}>{(m) => <span>{fmtTime(m)}</span>}</For>
        </div>
      </div>
      <Show
        when={props.runs.length > 0}
        fallback={<p class="mt-3 text-ui-sm text-muted-foreground">{t().empty}</p>}
      >
        <div class="mt-3 flex flex-col gap-2">
          <For each={props.runs.map((run) => run.id)}>
            {(id) => {
              const r = () => props.runs.find((run) => run.id === id)!;
              const over = () => profile().runOver.has(r().id);
              return (
                <div class="flex flex-col gap-1">
                  <div class="flex flex-wrap items-baseline justify-between gap-2 text-ui-sm">
                    <span class="font-medium text-foreground">{r().name}</span>
                    <span
                      class={`tabular-nums ${over() ? "text-destructive-text" : "text-muted-foreground"}`}
                    >
                      {fmtTime(r().startMinute)}–{fmtTime(r().startMinute + r().durationMinutes)} ·{" "}
                      {r().ratePerMin} {t().unit}
                    </span>
                  </div>
                  <div class="relative h-7 w-full rounded-lg border border-border bg-muted">
                    <div
                      role="slider"
                      tabindex={0}
                      aria-label={`${r().name} ${fmtTime(r().startMinute)}`}
                      aria-valuemin={0}
                      aria-valuemax={1440 - r().durationMinutes}
                      aria-valuenow={r().startMinute}
                      aria-valuetext={`${fmtTime(r().startMinute)} to ${fmtTime(r().startMinute + r().durationMinutes)}`}
                      onPointerDown={(e) => onDown(r(), e)}
                      onPointerMove={onMove}
                      onPointerUp={onEnd}
                      onPointerCancel={onEnd}
                      onLostPointerCapture={onEnd}
                      onKeyDown={(e) => onKey(r(), e)}
                      style={{
                        left: `${(r().startMinute / 1440) * 100}%`,
                        width: `${Math.max(4, (r().durationMinutes / 1440) * 100)}%`,
                      }}
                      class={`absolute top-0.5 bottom-0.5 flex items-center justify-center rounded-lg px-1.5 text-ui-sm select-none touch-none outline-none focus-key:underline ${dragId() === r().id ? "cursor-grabbing" : "cursor-grab"} ${over() ? "border border-current bg-card text-destructive-text font-medium" : "bg-primary text-primary-foreground"}`}
                    >
                      <span class="truncate tabular-nums">{r().ratePerMin}</span>
                    </div>
                  </div>
                </div>
              );
            }}
          </For>
        </div>
      </Show>
      <p class="mt-2.5 text-ui-sm text-muted-foreground">{t().dragHint}</p>
    </section>
  );
}
