import { createMemo, For } from "solid-js";
import type { ScaleBand, ScaleLinear, ScaleTime } from "d3-scale";
import { formatCompact, formatShortDate, useChart, useChartHover } from "./chart";

export interface XAxisProps {
  /** About how many labels. Default: one per ~90px. */
  numTicks?: number;
  /** Formats each label. */
  formatTick?: (value: unknown) => string;
  /** Fade labels near the hovered point so the tooltip's date reads cleanly. Default true. */
  hoverFade?: boolean;
  /** Distance below the plot, in px. Default 20. */
  offset?: number;
}

type Tick = { key: string; x: number; label: string };

/**
 * d3 rounds the tick count to a "nice" interval, so on a narrow plot a 30-day range can come back
 * with one monthly tick. Ask for more until there are at least two, then thin them so labels sit at
 * least `minGap` px apart. Used only when the caller did not set `numTicks`.
 */
function readableTicks<T>(ticks: (count: number) => T[], count: number, width: number, minGap = 56): T[] {
  let out = ticks(count);
  for (let c = count + 1; out.length < 2 && c <= count + 10; c++) out = ticks(c);
  const fit = Math.max(2, Math.floor(width / minGap));
  if (out.length <= fit) return out;
  const step = Math.ceil(out.length / fit);
  return out.filter((_, i) => i % step === 0);
}

/** Labels along the bottom of the plot. */
export function XAxis(props: XAxisProps) {
  const chart = useChart();
  const hover = useChartHover();
  const ticks = createMemo<Tick[]>(() => {
    const scale = chart.xScale();
    const width = chart.innerWidth();
    const count = props.numTicks ?? Math.max(2, Math.floor(width / 90));
    if (chart.xKind === "band") {
      const band = scale as ScaleBand<string>;
      const domain = band.domain();
      const step = Math.max(1, Math.ceil(domain.length / Math.max(1, Math.floor(width / 56))));
      return domain
        .filter((_, i) => i % step === 0)
        .map((d) => ({ key: d, x: (band(d) ?? 0) + band.bandwidth() / 2, label: props.formatTick ? props.formatTick(d) : d }));
    }
    if (chart.xKind === "linear") {
      const s = scale as ScaleLinear<number, number>;
      return (props.numTicks != null ? s.ticks(count) : readableTicks((c) => s.ticks(c), count, width)).map((t) => ({ key: String(t), x: s(t), label: props.formatTick ? props.formatTick(t) : formatCompact(t, chart.locale()) }));
    }
    const s = scale as ScaleTime<number, number>;
    return (props.numTicks != null ? s.ticks(count) : readableTicks((c) => s.ticks(c), count, width)).map((t) => ({ key: String(+t), x: s(t), label: props.formatTick ? props.formatTick(t) : formatShortDate(t, chart.locale()) }));
  });
  const hoverX = createMemo(() => {
    if (props.hoverFade === false || chart.xKind === "band") return null;
    const i = hover.index();
    const row = i == null ? undefined : chart.data()[i];
    return row ? chart.x(row) : null;
  });
  const opacity = (x: number) => {
    const hx = hoverX();
    if (hx == null) return 1;
    const d = Math.abs(hx - x);
    return d < 36 ? 0 : d < 72 ? (d - 36) / 36 : 1;
  };

  return (
    <g data-slot="chart-x-axis" pointer-events="none" transform={`translate(0,${chart.innerHeight() + (props.offset ?? 20)})`}>
      <For each={ticks()} keyed={(t) => t.key}>
        {(t) => (
          <text
            x={t().x}
            text-anchor="middle"
            dominant-baseline="middle"
            style={{ opacity: opacity(t().x) }}
            class="fill-muted-foreground text-ui-2xs tabular-nums transition-opacity duration-quick ease-ash motion-reduce:transition-none"
          >
            {t().label}
          </text>
        )}
      </For>
    </g>
  );
}

export interface YAxisProps {
  /** Value axis to label. Default `"left"`. */
  yAxisId?: string;
  /** Which side of the plot. Default `"left"`. */
  orientation?: "left" | "right";
  /** About how many labels. Default 5. */
  numTicks?: number;
  /** Exact values to label. */
  tickValues?: number[];
  /** Formats each label. Default: compact numbers (12K, 1.4M). */
  formatValue?: (value: number) => string;
  /** Gap between labels and the plot, in px. Default 8. */
  offset?: number;
}

/** Value labels beside the plot. */
export function YAxis(props: YAxisProps) {
  const chart = useChart();
  const ticks = createMemo(() => {
    const scale = chart.yScale(props.yAxisId);
    return (props.tickValues ?? scale.ticks(props.numTicks ?? 5)).map((v) => ({ v, y: scale(v) }));
  });
  const right = () => props.orientation === "right";
  const format = (v: number) => (props.formatValue ? props.formatValue(v) : formatCompact(v, chart.locale()));
  return (
    <g
      data-slot="chart-y-axis"
      pointer-events="none"
      transform={`translate(${right() ? chart.innerWidth() + (props.offset ?? 8) : -(props.offset ?? 8)},0)`}
    >
      <For each={ticks()} keyed={(t) => t.v}>
        {(t) => (
          <text
            y={t().y}
            text-anchor={right() ? "start" : "end"}
            dominant-baseline="middle"
            class="fill-muted-foreground text-ui-2xs tabular-nums"
          >
            {format(t().v)}
          </text>
        )}
      </For>
    </g>
  );
}
