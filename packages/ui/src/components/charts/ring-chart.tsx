import { createMemo, For, Show } from "solid-js";
import { arc as d3arc } from "d3-shape";
import { chartColor, formatNumber, num, type Row } from "./chart";
import { createItemHover, createReveal, ItemChartFrame } from "./frame";
import { Legend } from "./legend";
import { useFormatLocale, useLabels } from "../locale-provider";

export interface RingChartProps {
  /** One row per ring, outermost first. */
  data: readonly Row[];
  nameKey?: string;
  valueKey?: string;
  /** Key of each ring's full-circle value, or one number for all. Default 100. */
  max?: number | string;
  colorKey?: string;
  /** Ring thickness as a share of the radius step. Default 0.72. */
  thickness?: number;
  /** Default true. */
  showLegend?: boolean;
  formatValue?: (value: number, max: number) => string;
  animate?: boolean;
  height?: number;
  aspectRatio?: string;
  "aria-label"?: string;
  class?: string;
}

type Ring = { name: string; value: number; max: number; color: string; i: number };

/** Progress toward several targets as concentric rings, e.g. how much of each risk limit is used. */
export function RingChart(props: RingChartProps) {
  const locale = useFormatLocale();
  const labels = useLabels("chart");
  const hover = createItemHover();
  const rings = createMemo<Ring[]>(() =>
    props.data.map((row, i) => {
      const max = typeof props.max === "string" ? num(row[props.max]) : (props.max ?? 100);
      return {
        name: String(row[props.nameKey ?? "name"]),
        value: num(row[props.valueKey ?? "value"]) || 0,
        max: max || 100,
        color: (props.colorKey && (row[props.colorKey] as string)) || chartColor(i),
        i,
      };
    }),
  );
  const fmt = (r: Ring) => (props.formatValue ? props.formatValue(r.value, r.max) : `${Math.round((r.value / r.max) * 100)}%`);
  const describe = (i: number) => {
    const r = rings()[i];
    return r ? `${r.name}: ${fmt(r)} (${labels().ofMax(formatNumber(r.value, locale()), formatNumber(r.max, locale()))})` : "";
  };
  return (
    <ItemChartFrame
      hover={hover}
      count={rings().length}
      describe={describe}
      aria-label={props["aria-label"] ?? labels().ring}
      height={props.height}
      aspectRatio={props.aspectRatio}
      class={props.class}
      footer={
        <Show when={props.showLegend !== false}>
          <Legend
            align="center"
            items={rings().map((r) => ({ key: String(r.i), label: r.name, color: r.color, value: fmt(r) }))}
            onFocusItem={(k) => hover.setActive(k == null ? null : Number(k))}
          />
        </Show>
      }
    >
      {(size) => {
        const reveal = createReveal(() => size.width() > 0, () => props.animate);
        const outer = () => Math.min(size.width(), size.height()) / 2 - 4;
        const step = () => (outer() * 0.62) / Math.max(1, rings().length);
        const band = (i: number) => {
          const r1 = outer() - i * step();
          return { r0: r1 - step() * (props.thickness ?? 0.72), r1 };
        };
        const path = (i: number, end: number) => {
          const b = band(i);
          return d3arc().cornerRadius((b.r1 - b.r0) / 2)({ innerRadius: b.r0, outerRadius: b.r1, startAngle: 0, endAngle: end }) ?? "";
        };
        const active = () => (hover.active() == null ? null : rings()[hover.active()!]);
        return (
          <>
            <svg width={size.width()} height={size.height()} class="absolute inset-0 block" aria-hidden="true">
              <g transform={`translate(${size.width() / 2},${size.height() / 2})`}>
                <For each={rings()}>
                  {(r) => (
                    <g
                      onPointerEnter={() => hover.setActive(r.i)}
                      style={{ opacity: hover.active() == null || hover.active() === r.i ? 1 : 0.35 }}
                      class="transition-opacity duration-quick ease-ash motion-reduce:transition-none"
                    >
                      <path d={path(r.i, Math.PI * 2)} fill="var(--fill-active)" />
                      <path d={path(r.i, Math.PI * 2 * Math.min(1, r.value / r.max) * reveal())} fill={r.color} />
                    </g>
                  )}
                </For>
              </g>
            </svg>
            <div class="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
              <Show when={active()} fallback={<span class="text-ui-xs text-muted-foreground">{rings().length} targets</span>}>
                {(r) => (
                  <>
                    <span class="text-ui-lg font-semibold tabular-nums">{fmt(r())}</span>
                    <span class="text-ui-xs text-muted-foreground">{r().name}</span>
                  </>
                )}
              </Show>
            </div>
          </>
        );
      }}
    </ItemChartFrame>
  );
}
