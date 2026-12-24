import { createMemo, For, Show } from "solid-js";
import { scaleTime } from "d3-scale";
import { chartColor, chartVars, formatDate, formatShortDate, toDate } from "./chart";
import { createItemHover, createReveal, ItemChartFrame, ItemTooltip } from "./frame";
import { useFormatLocale, useLabels } from "../locale-provider";

export interface GanttTask {
  id: string;
  name: string;
  start: Date | string | number;
  end: Date | string | number;
  /** Tasks in the same group share a colour. */
  group?: string;
  /** Share done, 0–1, drawn as a darker fill. */
  progress?: number;
  /** A single-day point, drawn as a diamond. */
  milestone?: boolean;
}

export interface GanttChartProps {
  tasks: GanttTask[];
  /** Draw a line at this date. Default: none. */
  today?: Date;
  /** Row height in px. Default 32. */
  rowHeight?: number;
  /** Width of the task-name column in px. Default 160. */
  labelWidth?: number;
  animate?: boolean;
  "aria-label"?: string;
  class?: string;
}

const DAY: Intl.DateTimeFormatOptions = { month: "short", day: "numeric", year: "numeric" };

/** Tasks as bars along a timeline, one row each, e.g. a release or a strategy roll-out plan. */
export function GanttChart(props: GanttChartProps) {
  const locale = useFormatLocale();
  const labels = useLabels("chart");
  const hover = createItemHover();
  const rowH = () => props.rowHeight ?? 32;
  const labelW = () => props.labelWidth ?? 160;
  const axisH = 28;
  const groups = createMemo(() => [...new Set(props.tasks.map((t) => t.group ?? ""))]);
  const colorOf = (t: GanttTask) => chartColor(Math.max(0, groups().indexOf(t.group ?? "")));
  const describe = (i: number) => {
    const t = props.tasks[i];
    if (!t) return "";
    const when = t.milestone ? formatDate(toDate(t.start), locale(), DAY) : labels().dateRange(formatDate(toDate(t.start), locale(), DAY), formatDate(toDate(t.end), locale(), DAY));
    return `${t.name}: ${when}${t.progress != null ? `, ${Math.round(t.progress * 100)}% done` : ""}`;
  };
  return (
    <ItemChartFrame
      hover={hover}
      count={props.tasks.length}
      describe={describe}
      aria-label={props["aria-label"] ?? labels().gantt}
      height={axisH + rowH() * props.tasks.length + 4}
      class={props.class}
    >
      {(size) => {
        const reveal = createReveal(() => size.width() > 0, () => props.animate);
        const x = createMemo(() => {
          let lo = Number.POSITIVE_INFINITY;
          let hi = Number.NEGATIVE_INFINITY;
          for (const t of props.tasks) {
            lo = Math.min(lo, toDate(t.start).getTime());
            hi = Math.max(hi, toDate(t.end).getTime());
          }
          if (!Number.isFinite(lo)) [lo, hi] = [Date.now(), Date.now() + 86_400_000];
          return scaleTime()
            .domain([new Date(lo), new Date(hi)])
            .range([labelW(), size.width() - 8])
            .nice();
        });
        const ticks = () => x().ticks(Math.max(2, Math.floor((size.width() - labelW()) / 90)));
        const y = (i: number) => axisH + i * rowH();
        const bar = (t: GanttTask) => {
          const x0 = x()(toDate(t.start));
          const x1 = x()(toDate(t.end));
          return { x: x0, w: Math.max(4, (x1 - x0) * reveal()) };
        };
        const active = () => (hover.active() == null ? null : props.tasks[hover.active()!]);
        return (
          <>
            <svg width={size.width()} height={size.height()} class="absolute inset-0 block" aria-hidden="true">
              <For each={ticks()}>
                {(t) => (
                  <>
                    <line x1={x()(t)} x2={x()(t)} y1={axisH - 6} y2={size.height()} stroke={chartVars.grid} stroke-dasharray="4 4" />
                    <text x={x()(t)} y={12} text-anchor="middle" class="fill-muted-foreground text-ui-2xs">
                      {formatShortDate(t, locale())}
                    </text>
                  </>
                )}
              </For>
              <For each={props.tasks}>
                {(t, i) => {
                  const on = () => hover.active() === i();
                  const b = () => bar(t);
                  const cy = () => y(i()) + rowH() / 2;
                  const h = () => rowH() * 0.56;
                  return (
                    <g
                      onPointerEnter={() => hover.setActive(i())}
                      style={{ opacity: hover.active() == null || on() ? 1 : 0.45 }}
                      class="transition-opacity duration-quick ease-ash motion-reduce:transition-none"
                    >
                      <rect x={0} y={y(i())} width={size.width()} height={rowH()} fill={on() ? "var(--fill-hover)" : "transparent"} rx={4} />
                      <text x={8} y={cy()} dominant-baseline="middle" class="fill-foreground text-ui-sm">
                        {t.name}
                      </text>
                      <Show
                        when={!t.milestone}
                        fallback={
                          <rect
                            x={b().x - h() / 2.8}
                            y={cy() - h() / 2.8}
                            width={h() / 1.4}
                            height={h() / 1.4}
                            transform={`rotate(45 ${b().x} ${cy()})`}
                            fill={colorOf(t)}
                            rx={1.5}
                          />
                        }
                      >
                        <rect x={b().x} y={cy() - h() / 2} width={b().w} height={h()} rx={4} fill={colorOf(t)} fill-opacity={0.35} />
                        <rect x={b().x} y={cy() - h() / 2} width={b().w * Math.max(0, Math.min(1, t.progress ?? 1))} height={h()} rx={4} fill={colorOf(t)} />
                      </Show>
                    </g>
                  );
                }}
              </For>
              <Show when={props.today}>
                {(d) => (
                  <g pointer-events="none">
                    <line x1={x()(d())} x2={x()(d())} y1={axisH - 6} y2={size.height()} stroke={chartVars.negative} stroke-width={1.5} />
                    <circle cx={x()(d())} cy={axisH - 6} r={3} fill={chartVars.negative} />
                  </g>
                )}
              </Show>
            </svg>
            <Show when={active()}>
              {(t) => {
                const i = () => props.tasks.indexOf(t());
                return (
                  <ItemTooltip x={bar(t()).x + bar(t()).w} y={y(i()) + rowH() / 2} width={size.width()}>
                    <div class="font-medium">{t().name}</div>
                    <div class="text-ui-xs text-muted-foreground tabular-nums">
                      {t().milestone ? formatDate(toDate(t().start), locale(), DAY) : `${formatShortDate(toDate(t().start), locale())} – ${formatShortDate(toDate(t().end), locale())}`}
                      {t().progress != null ? ` · ${Math.round(t().progress! * 100)}% done` : ""}
                    </div>
                  </ItemTooltip>
                );
              }}
            </Show>
          </>
        );
      }}
    </ItemChartFrame>
  );
}
