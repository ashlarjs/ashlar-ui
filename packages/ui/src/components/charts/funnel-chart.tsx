import { createMemo, For } from "solid-js";
import { chartColor, formatNumber, num, type Row } from "./chart";
import { createItemHover, createReveal, ItemChartFrame } from "./frame";
import { useFormatLocale, useLabels } from "../locale-provider";

export interface FunnelChartProps {
  /** One row per stage, widest first. */
  data: readonly Row[];
  nameKey?: string;
  valueKey?: string;
  /** One colour for every stage. Default: `chart-1`, fading by stage. */
  color?: string;
  /** Cycle the chart palette instead. */
  palette?: boolean;
  /** Vertical gap between stages in px. Default 4. */
  gap?: number;
  formatValue?: (value: number) => string;
  animate?: boolean;
  height?: number;
  aspectRatio?: string;
  "aria-label"?: string;
  class?: string;
}

/** Stages that narrow as items drop out, with each stage's share of the first and of the previous. */
export function FunnelChart(props: FunnelChartProps) {
  const locale = useFormatLocale();
  const labels = useLabels("chart");
  const hover = createItemHover();
  const stages = createMemo(() => {
    const rows = props.data.map((row) => ({ name: String(row[props.nameKey ?? "name"]), value: Math.max(0, num(row[props.valueKey ?? "value"]) || 0) }));
    const first = rows[0]?.value || 1;
    return rows.map((r, i) => ({
      ...r,
      i,
      ofFirst: r.value / first,
      ofPrev: i === 0 ? 1 : r.value / (rows[i - 1].value || 1),
      color: props.palette ? chartColor(i) : props.color ?? "var(--chart-1)",
      opacity: props.palette || props.color ? 1 : 1 - (i / Math.max(1, rows.length)) * 0.55,
    }));
  });
  const fmt = (v: number) => (props.formatValue ? props.formatValue(v) : formatNumber(v, locale()));
  const pct = (v: number) => `${(v * 100).toFixed(1)}%`;
  const describe = (i: number) => {
    const s = stages()[i];
    return s ? `${s.name}: ${fmt(s.value)}, ${pct(s.ofFirst)} of the first stage${i > 0 ? `, ${pct(s.ofPrev)} of the previous` : ""}` : "";
  };
  return (
    <ItemChartFrame
      hover={hover}
      count={stages().length}
      describe={describe}
      aria-label={props["aria-label"] ?? labels().funnel}
      height={props.height}
      aspectRatio={props.aspectRatio ?? "2 / 1"}
      class={props.class}
    >
      {(size) => {
        const reveal = createReveal(() => size.width() > 0, () => props.animate);
        const labelW = () => Math.min(180, size.width() * 0.3);
        const plotW = () => size.width() - labelW();
        const rowH = () => (size.height() - (props.gap ?? 4) * (stages().length - 1)) / Math.max(1, stages().length);
        const top = (i: number) => i * (rowH() + (props.gap ?? 4));
        const w = (v: number) => Math.max(2, plotW() * v * reveal());
        const shape = (i: number) => {
          const s = stages()[i];
          const next = stages()[i + 1];
          const w0 = w(s.ofFirst);
          const w1 = next ? w(next.ofFirst) : w0;
          const cx = labelW() + plotW() / 2;
          const y0 = top(i);
          const y1 = y0 + rowH();
          return `M${cx - w0 / 2},${y0}H${cx + w0 / 2}L${cx + w1 / 2},${y1}H${cx - w1 / 2}Z`;
        };
        return (
          <svg width={size.width()} height={size.height()} class="absolute inset-0 block" aria-hidden="true">
            <For each={stages()}>
              {(s) => {
                const on = () => hover.active() === s.i;
                return (
                  <g
                    onPointerEnter={() => hover.setActive(s.i)}
                    style={{ opacity: hover.active() == null || on() ? 1 : 0.45 }}
                    class="transition-opacity duration-quick ease-ash motion-reduce:transition-none"
                  >
                    <rect x={0} y={top(s.i)} width={size.width()} height={rowH()} fill="transparent" />
                    <path d={shape(s.i)} fill={s.color} fill-opacity={s.opacity} />
                    <text x={0} y={top(s.i) + rowH() / 2 - 7} dominant-baseline="middle" class="fill-foreground text-ui-sm font-medium">
                      {s.name}
                    </text>
                    <text x={0} y={top(s.i) + rowH() / 2 + 9} dominant-baseline="middle" class="fill-muted-foreground text-ui-xs tabular-nums">
                      {fmt(s.value)} · {s.i === 0 ? "100%" : `${pct(s.ofPrev)} of previous`}
                    </text>
                  </g>
                );
              }}
            </For>
          </svg>
        );
      }}
    </ItemChartFrame>
  );
}
