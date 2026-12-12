import type { JSX } from "@solidjs/web";
import { createEffect, createMemo, For, Show, untrack } from "solid-js";
import { animate } from "motion";
import type { ScaleBand } from "d3-scale";
import { cn } from "../../lib/utils";
import { SPRING_PANEL } from "../../lib/motion";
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
          <For each={props.rows}>
            {(r) => (
              <div class="flex items-center justify-between gap-6">
                <div class="flex min-w-0 items-center gap-2">
                  <Show when={r.color}>
                    <span class="size-2 shrink-0 rounded-full" style={{ "background-color": r.color }} />
                  </Show>
                  <span class="truncate text-ui-sm text-muted-foreground">{r.label}</span>
                </div>
                <span class="text-right text-ui-sm font-medium text-popover-foreground tabular-nums">{r.value}</span>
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

/**
 * Follows the pointer (or arrow keys) across the plot: a crosshair, dots on each line, a date pill
 * and a panel listing every series at that point.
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

  // HTML layer: the panel and the date pill.
  let box: HTMLDivElement | undefined;
  let shown = false;
  const place = createMemo(() => {
    const a = active();
    if (!a) return null;
    const m = chart.margin();
    return { x: m.left + a.x, top: m.top };
  });

  createEffect(place, (p) => {
    if (!box) return;
    if (!p) {
      shown = false;
      return;
    }
    const w = box.offsetWidth;
    const gap = chart.xKind === "band" ? chart.bandwidth() / 2 + 12 : 16;
    let left = p.x + gap;
    if (left + w > chart.width()) left = p.x - gap - w;
    if (left < 0) left = Math.max(0, Math.min(chart.width() - w, p.x - w / 2));
    const top = p.top;
    if (!shown || !untrack(chart.animated)) {
      box.style.transform = `translate(${left}px, ${top}px)`;
      shown = true;
      return;
    }
    const controls = animate(box, { x: left, y: top }, SPRING_PANEL);
    return () => controls.stop();
  });

  const title = () => {
    const a = active();
    if (!a) return "";
    return props.title ? props.title(a.row, a.index) : chart.formatX(chart.xValue(a.row));
  };
  const rows = () => {
    const a = active();
    if (!a) return [];
    return props.rows ? props.rows(a.row, a.index) : defaultTooltipRows(chart.visibleSeries(), a.row, a.index, chart.formatValue);
  };

  chart.registerSlot("overlay", () => (
    <>
      <Show when={props.showDatePill !== false && chart.xKind === "time" && active()}>
        {(a) => (
          <div
            data-slot="chart-date-pill"
            class="absolute top-0 left-0 rounded-full bg-popover px-2 py-0.5 text-ui-2xs font-medium whitespace-nowrap text-popover-foreground tabular-nums shadow-surface"
            style={{
              transform: `translate(calc(${chart.margin().left + a().x}px - 50%), calc(${chart.margin().top + chart.innerHeight() + 20}px - 50%))`,
            }}
          >
            {chart.formatXShort(chart.xValue(a().row))}
          </div>
        )}
      </Show>
      <div
        ref={box}
        data-slot="chart-tooltip"
        aria-hidden="true"
        class={cn(
          "absolute top-0 left-0 z-10 overflow-hidden frame-md bg-popover shadow-surface transition-opacity duration-quick ease-ash motion-reduce:transition-none",
          active() ? "opacity-100" : "opacity-0",
          props.class,
        )}
      >
        <Show when={active()}>
          {(a) => (props.content ? props.content(a().row, a().index) : <TooltipContent title={title()} rows={rows()} />)}
        </Show>
      </div>
    </>
  ));

  return (
    <g data-slot="chart-tooltip-marks" pointer-events="none">
      <Show when={props.showCrosshair !== false}>
        <ChartCrosshair />
      </Show>
      <Show when={active()}>
        {(a) => (
          <For each={dots()} keyed={(d) => d.key}>
            {(d) => (
              <circle cx={a().x} cy={d().y} r={4} fill={d().color} stroke={chartVars.surface} stroke-width={2} />
            )}
          </For>
        )}
      </Show>
    </g>
  );
}
