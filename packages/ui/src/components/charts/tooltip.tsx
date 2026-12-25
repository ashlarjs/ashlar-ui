import type { JSX } from "@solidjs/web";
import { createEffect, createMemo, createSignal, For, onCleanup, Show, untrack } from "solid-js";
import { animate } from "motion";
import type { ScaleBand } from "d3-scale";
import { cn } from "../../lib/utils";
import { EASE_OUT, reducedMotion } from "../../lib/motion";
import { chartVars, isFiniteNumber, num, useChart, useChartHover, type ResolvedSeries, type Row } from "./chart";

export interface TooltipRow {
  label: string;
  value: string;
  color?: string;
}

export interface ChartTooltipProps {
  /** Vertical line at the hovered point (a band highlight on category charts). Default true. */
  showCrosshair?: boolean;
  /** Dots where each line or area meets the crosshair. Default true. */
  showDots?: boolean;
  /** Date pill under the crosshair on time charts. Default true. */
  showDatePill?: boolean;
  /** Replaces the rows; the header stays unless `content` is set. */
  rows?: (row: Row, index: number) => TooltipRow[];
  /** Replaces the whole panel body. */
  content?: (row: Row, index: number) => JSX.Element;
  /** Header text. Default: the formatted x value. */
  title?: (row: Row, index: number) => string;
  class?: string;
}

/** Default rows: one per visible series, or what a series supplies (candles list open, high, low, close). */
export function defaultTooltipRows(series: ResolvedSeries[], row: Row, index: number, format: (v: number, s: ResolvedSeries, r: Row) => string): TooltipRow[] {
  const out: TooltipRow[] = [];
  for (const s of series) {
    if (s.tooltip === false) continue;
    if (s.tooltipRows) {
      out.push(...s.tooltipRows(row));
      continue;
    }
    const v = num(row[s.dataKey]);
    out.push({ label: s.label, color: s.colorOf ? s.colorOf(row, index) : s.color, value: isFiniteNumber(v) ? format(v, s, row) : "–" });
  }
  return out;
}

/** The panel's body: a header and coloured rows. Use it inside custom `content`. */
export function TooltipContent(props: { title?: string; rows: TooltipRow[]; children?: JSX.Element }) {
  return (
    <div class="min-w-36">
      <Show when={props.title}>
        <div class="border-b border-border px-3 py-2 text-ui-sm font-medium text-popover-foreground">{props.title}</div>
      </Show>
      <Show when={props.rows.length > 0 || props.children}>
        <div class="flex flex-col gap-1.5 px-3 py-2.5">
          {/* Keyed by label: moving to the next point updates the text in place instead of rebuilding rows. */}
          <For each={props.rows} keyed={(r) => r.label}>
            {(r) => (
              <div class="flex items-center justify-between gap-6">
                <div class="flex min-w-0 items-center gap-2">
                  <Show when={r().color}>
                    <span class="size-2 shrink-0 rounded-full" style={{ "background-color": r().color }} />
                  </Show>
                  <span class="truncate text-ui-sm text-muted-foreground">{r().label}</span>
                </div>
                <span class="text-right text-ui-sm font-medium text-popover-foreground tabular-nums">{r().value}</span>
              </div>
            )}
          </For>
          {props.children}
        </div>
      </Show>
    </div>
  );
}

/** A vertical line at the hovered point. `ChartTooltip` draws one already; use this without a tooltip. */
export function ChartCrosshair(props: { stroke?: string; strokeDasharray?: string }) {
  const chart = useChart();
  const hover = useChartHover();
  const x = createMemo(() => {
    const i = hover.index();
    const row = i == null ? undefined : chart.data()[i];
    return row ? chart.x(row) : null;
  });
  const step = () => (chart.xKind === "band" ? (chart.xScale() as ScaleBand<string>).step() : chart.bandwidth());
  return (
    <Show when={x() != null}>
      <Show
        when={chart.xKind !== "band"}
        fallback={
          <rect
            x={x()! - step() / 2}
            y={0}
            width={step()}
            height={chart.innerHeight()}
            fill="var(--fill-hover)"
            rx={4}
            pointer-events="none"
          />
        }
      >
        <line
          x1={x()!}
          x2={x()!}
          y1={0}
          y2={chart.innerHeight()}
          stroke={props.stroke ?? chartVars.crosshair}
          stroke-dasharray={props.strokeDasharray}
          pointer-events="none"
          shape-rendering="crispEdges"
        />
      </Show>
    </Show>
  );
}

interface Pose {
  x: number;
  ys: Record<string, number>;
  left: number;
}

/**
 * Follows the pointer (or arrow keys) across the plot: a crosshair, dots on each line, a date pill
 * and a panel listing every series at that point.
 *
 * Every moving part lives in the HTML overlay and moves by `transform` alone, so a hover never
 * repaints the SVG. Use a short, non-overshooting interpolation while scrubbing.
 */
export function ChartTooltip(props: ChartTooltipProps) {
  const chart = useChart();
  const hover = useChartHover();

  const active = createMemo(() => {
    const i = hover.index();
    if (i == null) return null;
    const row = chart.data()[i];
    if (!row) return null;
    return { index: i, row, x: chart.x(row) };
  });

  // Retain the last row during the opacity exit so the card never collapses to an empty box.
  const [exiting, hold] = createSignal<ReturnType<typeof active>>(null);
  createEffect(active, (value) => {
    if (value) {
      hold(value);
      return;
    }
    const timer = setTimeout(() => hold(null), 110);
    return () => clearTimeout(timer);
  });
  const displayed = () => active() ?? exiting();

  const dots = createMemo(() => {
    const a = active();
    if (!a || props.showDots === false) return [];
    return chart
      .visibleSeries()
      .filter((s) => s.kind === "line" || s.kind === "area")
      .flatMap((s) => {
        const stack = chart.stackOf(s.dataKey);
        const v = stack ? stack.hi[a.index] : num(a.row[s.dataKey]);
        if (!isFiniteNumber(v)) return [];
        return [{ key: s.dataKey, color: s.color, y: chart.yScale(s.yAxisId)(v) }];
      });
  });

  const step = () => (chart.xKind === "band" ? (chart.xScale() as ScaleBand<string>).step() : chart.bandwidth());

  let box: HTMLDivElement | undefined;
  let crosshair: HTMLDivElement | undefined;
  let pill: HTMLDivElement | undefined;
  const dotEls = new Map<string, HTMLDivElement>();

  // Writes a pose straight to the DOM: no reactive work per frame.
  const apply = (p: Pose) => {
    const m = chart.margin();
    const x = m.left + p.x;
    if (crosshair) {
      const offset = chart.xKind === "band" ? step() / 2 : 0.5;
      crosshair.style.transform = `translate3d(${x - offset}px, ${m.top}px, 0)`;
    }
    for (const [key, el] of dotEls) {
      const y = p.ys[key];
      if (y != null) el.style.transform = `translate3d(${x - 5}px, ${m.top + y - 5}px, 0)`;
    }
    if (pill) pill.style.transform = `translate3d(${x}px, ${m.top + chart.innerHeight() + 20}px, 0) translate(-50%, -50%)`;
    if (box) box.style.transform = `translate3d(${p.left}px, ${m.top}px, 0)`;
  };

  let pose: Pose | null = null;
  let width = 0;
  let measuredFor = -1;

  createEffect(
    () => {
      const a = active();
      if (!a) return null;
      const ys: Record<string, number> = {};
      for (const d of dots()) ys[d.key] = d.y;
      return { index: a.index, x: a.x, ys, chartWidth: chart.width(), left: chart.margin().left };
    },
    (t) => {
      if (!t) {
        pose = null;
        return;
      }
      // Measure the panel once per point, never per frame.
      if (box && (measuredFor !== t.index || !width)) {
        width = box.offsetWidth;
        measuredFor = t.index;
      }
      const px = t.left + t.x;
      const gap = chart.xKind === "band" ? chart.bandwidth() / 2 + 12 : 16;
      let left = px + gap;
      if (left + width > t.chartWidth) left = px - gap - width;
      if (left < 0) left = Math.max(0, Math.min(t.chartWidth - width, px - width / 2));
      const to: Pose = { x: t.x, ys: t.ys, left };

      const from = pose;
      if (!from || !untrack(chart.animated) || reducedMotion()) {
        pose = to;
        apply(to);
        return;
      }
      const controls = animate(0, 1, {
        duration: 0.105, ease: EASE_OUT,
        onUpdate: (k) => {
          const ys: Record<string, number> = {};
          for (const key in to.ys) {
            const a = from.ys[key] ?? to.ys[key]!;
            ys[key] = a + (to.ys[key]! - a) * k;
          }
          pose = { x: from.x + (to.x - from.x) * k, ys, left: from.left + (to.left - from.left) * k };
          apply(pose);
        },
      });
      return () => controls.stop();
    },
  );

  const title = () => {
    const a = displayed();
    if (!a) return "";
    return props.title ? props.title(a.row, a.index) : chart.formatX(chart.xValue(a.row));
  };
  const rows = () => {
    const a = displayed();
    if (!a) return [];
    return props.rows ? props.rows(a.row, a.index) : defaultTooltipRows(chart.visibleSeries(), a.row, a.index, chart.formatValue);
  };

  const fade = "motion-safe:transition-opacity motion-safe:duration-100 motion-safe:ease-out";

  chart.registerSlot("overlay", () => (
    <>
      <div data-slot="chart-tooltip-marks" aria-hidden="true" class={cn("absolute inset-0", fade, active() ? "opacity-100" : "opacity-0")}>
        <Show when={props.showCrosshair !== false}>
          <div
            ref={crosshair}
            class={cn("absolute top-0 left-0 will-change-transform", chart.xKind === "band" ? "rounded-[4px] bg-fill-hover" : "")}
            style={{
              width: chart.xKind === "band" ? `${step()}px` : "1px",
              height: `${chart.innerHeight()}px`,
              "background-color": chart.xKind === "band" ? undefined : chartVars.crosshair,
            }}
          />
        </Show>
        <For each={dots()} keyed={(d) => d.key}>
          {(d) => {
            // Rows are keyed by `key`, so it is fixed for the row's life. Solid 2 forbids onCleanup
            // inside a ref callback; register it in the row's own scope.
            const key = untrack(() => d().key);
            onCleanup(() => dotEls.delete(key));
            return (
              <div
                ref={(el) => dotEls.set(key, el)}
                class="absolute top-0 left-0 size-2.5 rounded-full will-change-transform"
                style={{ "background-color": d().color, "box-shadow": `inset 0 0 0 2px ${chartVars.surface}` }}
              />
            );
          }}
        </For>
      </div>
      <Show when={props.showDatePill !== false && chart.xKind === "time" && active()}>
        {(a) => (
          <div
            ref={pill}
            data-slot="chart-date-pill"
            class="absolute top-0 left-0 rounded-full border border-border bg-popover text-popover-foreground shadow-surface px-2 py-0.5 text-ui-2xs font-medium whitespace-nowrap text-popover-foreground tabular-nums will-change-transform"
          >
            {chart.formatXShort(chart.xValue(a().row))}
          </div>
        )}
      </Show>
      <div
        ref={box}
        data-slot="chart-tooltip"
        aria-hidden="true"
        class={cn("pointer-events-none absolute top-0 left-0 z-10 overflow-hidden frame-md border border-border/60 bg-popover text-popover-foreground shadow-surface will-change-transform", fade, active() ? "opacity-100" : "opacity-0", props.class)}
      >
        <Show when={displayed()}>
          {(a) => (props.content ? props.content(a().row, a().index) : <TooltipContent title={title()} rows={rows()} />)}
        </Show>
      </div>
    </>
  ));

  return null;
}
