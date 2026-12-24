import { createMemo, createSignal, For, Show } from "solid-js";
import { cn } from "../../lib/utils";
import { chartVars, createParentSize, formatDate, formatLongDate, formatNumber, isFiniteNumber, num, toDate, type Row } from "./chart";
import { Legend } from "./legend";
import { useFormatLocale, useLabels } from "../locale-provider";

export interface HeatmapProps {
  /** One row per day: `date` and `value` (keys configurable). Missing days draw empty. */
  data: readonly Row[];
  dateKey?: string;
  valueKey?: string;
  /** `sequential` shades one colour by size; `diverging` shades gains and losses apart. Default `"sequential"`. */
  scale?: "sequential" | "diverging";
  /** Colour for sequential shading. Default `chart-1`. */
  color?: string;
  positiveColor?: string;
  negativeColor?: string;
  /** Number of shades per side. Default 4. */
  levels?: number;
  /** First day of the week: 0 Sunday, 1 Monday. Default 1. */
  weekStart?: 0 | 1;
  /** Gap between cells in px. Default 3. */
  gap?: number;
  /** Largest cell size in px. Default 16. */
  maxCellSize?: number;
  /** Shade key below the calendar. Default true. */
  showLegend?: boolean;
  formatValue?: (value: number) => string;
  "aria-label"?: string;
  class?: string;
}

const DAY_MS = 86_400_000;

function dayKey(d: Date) {
  return `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
}

/** A contribution-style calendar: one cell per day, weeks as columns, shaded by value. */
export function Heatmap(props: HeatmapProps) {
  const locale = useFormatLocale();
  const labels = useLabels("chart");
  let box: HTMLDivElement | undefined;
  const size = createParentSize(() => box);
  const [active, setActive] = createSignal<number | null>(null);
  const [fromKeyboard, setFromKeyboard] = createSignal(false);
  const gap = () => props.gap ?? 3;
  const weekStart = () => props.weekStart ?? 1;
  const labelW = 28;
  const labelH = 18;

  const days = createMemo(() => {
    const dk = props.dateKey ?? "date";
    const vk = props.valueKey ?? "value";
    const byDay = new Map<string, number>();
    let first = Number.POSITIVE_INFINITY;
    let last = Number.NEGATIVE_INFINITY;
    for (const row of props.data) {
      const d = toDate(row[dk]);
      const t = d.getTime();
      if (!Number.isFinite(t)) continue;
      first = Math.min(first, t);
      last = Math.max(last, t);
      const v = num(row[vk]);
      if (isFiniteNumber(v)) byDay.set(dayKey(d), (byDay.get(dayKey(d)) ?? 0) + v);
    }
    if (!Number.isFinite(first)) return [];
    const start = new Date(first);
    start.setHours(0, 0, 0, 0);
    start.setDate(start.getDate() - ((start.getDay() - weekStart() + 7) % 7));
    const end = new Date(last);
    end.setHours(0, 0, 0, 0);
    const out: { date: Date; value: number | null; col: number; row: number; inRange: boolean }[] = [];
    // Step by calendar fields, not milliseconds, so DST changes never skip or repeat a day.
    for (let i = 0; ; i++) {
      const date = new Date(start.getFullYear(), start.getMonth(), start.getDate() + i);
      if (date.getTime() > end.getTime()) break;
      const v = byDay.get(dayKey(date));
      out.push({ date, value: v ?? null, col: Math.floor(i / 7), row: i % 7, inRange: date.getTime() >= first - DAY_MS });
    }
    return out;
  });
  const weeks = () => (days().length ? days()[days().length - 1].col + 1 : 0);
  const cell = createMemo(() => {
    const w = size.width() - labelW;
    const fit = weeks() ? Math.floor(w / weeks() - gap()) : 0;
    return Math.max(4, Math.min(props.maxCellSize ?? 16, fit));
  });
  const step = () => cell() + gap();

  const extent = createMemo(() => {
    let maxAbs = 0;
    let max = 0;
    let min = 0;
    for (const d of days()) {
      if (d.value == null) continue;
      maxAbs = Math.max(maxAbs, Math.abs(d.value));
      max = Math.max(max, d.value);
      min = Math.min(min, d.value);
    }
    return { maxAbs, max, min };
  });
  const levels = () => props.levels ?? 4;
  const shade = (color: string, level: number) => `color-mix(in oklab, ${color} ${Math.round((level / levels()) * 85 + 15)}%, transparent)`;
  const fillFor = (v: number | null) => {
    if (v == null || v === 0) return "var(--fill-active)";
    if (props.scale === "diverging") {
      const level = Math.max(1, Math.ceil((Math.abs(v) / (extent().maxAbs || 1)) * levels()));
      return shade(v > 0 ? (props.positiveColor ?? chartVars.positive) : (props.negativeColor ?? chartVars.negative), level);
    }
    const level = Math.max(1, Math.ceil((v / (extent().max || 1)) * levels()));
    return shade(props.color ?? "var(--chart-1)", Math.min(levels(), level));
  };
  const fmt = (v: number) => (props.formatValue ? props.formatValue(v) : formatNumber(v, locale()));
  const describe = (i: number) => {
    const d = days()[i];
    if (!d) return "";
    return `${formatLongDate(d.date, locale())}: ${d.value == null ? labels().noValue : fmt(d.value)}`;
  };

  const months = createMemo(() => {
    const out: { col: number; label: string }[] = [];
    let prev = -1;
    for (const d of days()) {
      if (d.row !== 0) continue;
      const m = d.date.getMonth();
      if (m !== prev) {
        out.push({ col: d.col, label: formatDate(d.date, locale(), { month: "short" }) });
        prev = m;
      }
    }
    // Drop a label squeezed against the next one.
    return out.filter((m, i) => i === out.length - 1 || out[i + 1].col - m.col >= 3);
  });

  function onKeyDown(e: KeyboardEvent) {
    const n = days().length;
    if (!n) return;
    const cur = active() ?? n - 1;
    let next: number | null = cur;
    if (e.key === "ArrowRight") next = cur + 7;
    else if (e.key === "ArrowLeft") next = cur - 7;
    else if (e.key === "ArrowDown") next = cur + 1;
    else if (e.key === "ArrowUp") next = cur - 1;
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = n - 1;
    else if (e.key === "Escape") next = null;
    else return;
    e.preventDefault();
    setFromKeyboard(true);
    setActive(next == null ? null : Math.max(0, Math.min(n - 1, next)));
  }
  const activeCell = createMemo(() => {
    const i = active();
    return i == null ? null : days()[i] ? { i, ...days()[i] } : null;
  });

  const legendItems = () => {
    if (props.showLegend === false) return [];
    const f = (v: number) => fmt(Math.round(v));
    if (props.scale === "diverging") {
      const { min, max } = extent();
      return [
        { key: "loss", label: labels().lossTo(f(min)), color: shade(props.negativeColor ?? chartVars.negative, levels()) },
        { key: "none", label: labels().none, color: "var(--fill-active)" },
        { key: "gain", label: labels().gainTo(f(max)), color: shade(props.positiveColor ?? chartVars.positive, levels()) },
      ];
    }
    return [
      { key: "low", label: labels().less, color: shade(props.color ?? "var(--chart-1)", 1) },
      { key: "high", label: labels().moreTo(f(extent().max)), color: shade(props.color ?? "var(--chart-1)", levels()) },
    ];
  };

  return (
    <div data-slot="heatmap" class={cn("flex w-full min-w-0 flex-col gap-3", props.class)}>
      <div
        ref={box}
        role="group"
        aria-roledescription="calendar heatmap"
        aria-label={props["aria-label"] ?? labels().heatmap}
        tabindex={0}
        onKeyDown={onKeyDown}
        onBlur={() => fromKeyboard() && setActive(null)}
        onPointerLeave={() => setActive(null)}
        class="relative w-full rounded-inner outline-none select-none focus-key:focus-border"
        style={{ height: `${labelH + step() * 7}px` }}
      >
        <Show when={size.width() > 0}>
          <svg width={size.width()} height={labelH + step() * 7} class="block" aria-hidden="true">
            <g transform={`translate(${labelW},0)`}>
              <For each={months()}>
                {(m) => (
                  <text x={m.col * step()} y={10} class="fill-muted-foreground text-ui-2xs">
                    {m.label}
                  </text>
                )}
              </For>
            </g>
            <For each={[1, 3, 5]}>
              {(r) => (
                <text x={0} y={labelH + r * step() + cell() / 2} dominant-baseline="middle" class="fill-muted-foreground text-ui-2xs">
                  {formatDate(new Date(2024, 0, 7 + ((r + weekStart()) % 7)), locale(), { weekday: "short" })}
                </text>
              )}
            </For>
            <g transform={`translate(${labelW},${labelH})`}>
              <For each={days()}>
                {(d, i) => (
                  <rect
                    x={d.col * step()}
                    y={d.row * step()}
                    width={cell()}
                    height={cell()}
                    rx={Math.min(3, cell() / 4)}
                    fill={d.inRange ? fillFor(d.value) : "transparent"}
                    stroke={active() === i() ? chartVars.foreground : "none"}
                    stroke-width={1.5}
                    onPointerEnter={() => {
                      setFromKeyboard(false);
                      setActive(i());
                    }}
                  />
                )}
              </For>
            </g>
          </svg>
          <Show when={activeCell()}>
            {(c) => {
              const left = () => labelW + c().col * step() + cell() / 2;
              return (
                <div
                  aria-hidden="true"
                  class="motion-safe:animate-in motion-safe:fade-in-0 motion-safe:duration-100 motion-safe:ease-out motion-safe:transition-[left,top] pointer-events-none absolute z-10 -translate-x-1/2 -translate-y-full frame-md border border-border bg-popover text-popover-foreground shadow-surface px-2.5 py-1.5 text-ui-sm whitespace-nowrap text-popover-foreground"
                  style={{
                    left: `${Math.max(60, Math.min(size.width() - 60, left()))}px`,
                    top: `${labelH + c().row * step() - 6}px`,
                  }}
                >
                  <span class="text-muted-foreground">{formatLongDate(c().date, locale())}</span>{" "}
                  <span class="font-medium tabular-nums">{c().value == null ? "–" : fmt(c().value!)}</span>
                </div>
              );
            }}
          </Show>
        </Show>
        <span role="status" aria-live="polite" aria-atomic="true" class="sr-only">
          {fromKeyboard() && active() != null ? describe(active()!) : ""}
        </span>
      </div>
      <Show when={props.showLegend !== false}>
        <Legend items={legendItems()} class="text-ui-xs" />
      </Show>
    </div>
  );
}
