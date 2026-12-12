import { createMemo, For, Show } from "solid-js";
import { isFiniteNumber, num, useChart, useChartHover, useSeriesDim, type Row } from "./chart";

/** A rectangle path with the value end rounded. `h` may be negative (bars below zero). */
export function barPath(x: number, y0: number, y1: number, w: number, radius: number): string {
  const top = Math.min(y0, y1);
  const h = Math.abs(y1 - y0);
  if (w <= 0 || h <= 0) return "";
  const r = Math.max(0, Math.min(radius, w / 2, h));
  const up = y1 <= y0; // value end at the top
  if (up) {
    return `M${x},${top + h}V${top + r}Q${x},${top} ${x + r},${top}H${x + w - r}Q${x + w},${top} ${x + w},${top + r}V${top + h}Z`;
  }
  return `M${x},${top}V${top + h - r}Q${x},${top + h} ${x + r},${top + h}H${x + w - r}Q${x + w},${top + h} ${x + w},${top + h - r}V${top}Z`;
}

export interface BarProps {
  /** Key of the values to plot. */
  dataKey: string;
  /** Name in the tooltip and legend. Default: `dataKey`. */
  label?: string;
  /** Default: the next chart colour. */
  fill?: string;
  /** Per-row colour: a function of the row, e.g. green for gains and red for losses. */
  fillBy?: (row: Row, index: number) => string;
  /** Corner radius at the value end. Default 4. */
  radius?: number;
  /** Opacity of the other bars while one is hovered. Default 0.35. */
  fadedOpacity?: number;
  /** Gap between grouped bars in px. Default 3. */
  groupGap?: number;
  /** Gap between stacked segments in px. Default 0. */
  stackGap?: number;
  /** Key of the lower end, for floating bars (waterfalls, ranges). Default: zero. */
  baseKey?: string;
  /** Value axis. Default `"left"`. */
  yAxisId?: string;
  /** Print each value above its bar. */
  showValue?: boolean;
  formatValueLabel?: (value: number) => string;
  /** Listed in the tooltip and legend. Default true. */
  tooltip?: boolean;
  formatValue?: (value: number, row: Row) => string;
}

/** A series drawn as bars. Groups side by side, or stacks when the chart is `stacked`. */
export function Bar(props: BarProps) {
  const chart = useChart();
  const hover = useChartHover();
  chart.register(() => ({
    dataKey: props.dataKey,
    kind: "bar",
    label: props.label,
    color: props.fill,
    yAxisId: props.yAxisId,
    tooltip: props.tooltip,
    domainKeys: props.baseKey ? [props.baseKey] : undefined,
    stack: props.baseKey ? false : undefined,
    formatValue: props.formatValue,
    colorOf: props.fillBy,
  }));
  const color = () => chart.seriesOf(props.dataKey)?.color ?? "var(--chart-1)";
  const dim = useSeriesDim(() => props.dataKey);

  const slot = createMemo(() => {
    const bars = chart.visibleSeries().filter((s) => s.kind === "bar");
    const groups = chart.stacked() ? 1 : Math.max(1, bars.length);
    const position = chart.stacked() ? 0 : Math.max(0, bars.findIndex((s) => s.dataKey === props.dataKey));
    const band = chart.bandwidth();
    const gap = groups > 1 ? (props.groupGap ?? 3) : 0;
    const width = Math.max(1, (band - gap * (groups - 1)) / groups);
    return { width, offset: -band / 2 + position * (width + gap) };
  });

  const bars = createMemo(() => {
    const y = chart.yScale(props.yAxisId);
    const stack = chart.stackOf(props.dataKey);
    const s = slot();
    const data = chart.data();
    const n = data.length;
    const reveal = chart.reveal();
    const gap = stack ? (props.stackGap ?? 0) / 2 : 0;
    return data.flatMap((row, i) => {
      let lo: number;
      let hi: number;
      if (stack) {
        lo = stack.lo[i];
        hi = stack.hi[i];
      } else {
        lo = props.baseKey ? num(row[props.baseKey]) : 0;
        hi = num(row[props.dataKey]);
      }
      if (!isFiniteNumber(hi) || !isFiniteNumber(lo)) return [];
      // Grow from the base, staggered left to right.
      const t = Math.max(0, Math.min(1, reveal * 1.5 - (i / Math.max(1, n)) * 0.5));
      const shown = lo + (hi - lo) * (1 - (1 - t) ** 3);
      const y0 = y(lo);
      const y1 = y(shown);
      const dir = y1 <= y0 ? 1 : -1;
      const x = chart.x(row) + s.offset;
      const isTop = !stack || Math.abs(hi) >= Math.abs(lo);
      return [
        {
          i,
          row,
          value: hi - lo,
          d: barPath(x, y0 - dir * gap, y1 + dir * gap, s.width, isTop ? (props.radius ?? 4) : 0),
          x: x + s.width / 2,
          labelY: Math.min(y0, y1) - 6,
          fill: props.fillBy ? props.fillBy(row, i) : color(),
        },
      ];
    });
  });

  const opacity = (i: number) => {
    const h = hover.index();
    return (h == null || h === i ? 1 : (props.fadedOpacity ?? 0.35)) * dim();
  };

  return (
    <Show when={!chart.hidden().has(props.dataKey)}>
      <g data-slot="chart-bar">
        <For each={bars()} keyed={(b) => b.i}>
          {(b) => (
            <path
              d={b().d}
              fill={b().fill}
              style={{ opacity: opacity(b().i) }}
              class="transition-opacity duration-quick ease-ash motion-reduce:transition-none"
            />
          )}
        </For>
        <Show when={props.showValue}>
          <For each={bars()} keyed={(b) => b.i}>
            {(b) => (
              <text x={b().x} y={b().labelY} text-anchor="middle" class="fill-foreground text-ui-2xs font-medium tabular-nums" style={{ opacity: opacity(b().i) }}>
                {props.formatValueLabel ? props.formatValueLabel(b().value) : chart.formatValue(b().value)}
              </text>
            )}
          </For>
        </Show>
      </g>
    </Show>
  );
}
