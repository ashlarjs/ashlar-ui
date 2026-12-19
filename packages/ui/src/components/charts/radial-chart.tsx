import { createMemo, For, Show } from "solid-js";
import { arc as d3arc } from "d3-shape";
import { scaleBand, scaleRadial } from "d3-scale";
import { chartColor, chartVars, formatNumber, num, type Row } from "./chart";
import { createItemHover, createReveal, ItemChartFrame, ItemTooltip } from "./frame";
import { useFormatLocale, useLabels } from "../locale-provider";

export interface RadialChartProps {
  /** One row per bar, drawn clockwise from the top. */
  data: readonly Row[];
  nameKey?: string;
  valueKey?: string;
  /** Colour for every bar, or `"palette"` to cycle the chart colours. Default `chart-1`. */
  color?: string;
  /** Per-row colour. */
  fillBy?: (row: Row, index: number) => string;
  /** Empty centre as a share of the radius. Default 0.3. */
  innerRadius?: number;
  /** Labels outside each bar. Default true. */
  showLabels?: boolean;
  formatValue?: (value: number) => string;
  animate?: boolean;
  height?: number;
  aspectRatio?: string;
  "aria-label"?: string;
  class?: string;
}

/** Bars arranged around a circle, for cyclic categories such as hours of the day or months. */
export function RadialChart(props: RadialChartProps) {
  const locale = useFormatLocale();
  const labels = useLabels("chart");
  const hover = createItemHover();
  const items = createMemo(() =>
    props.data.map((row, i) => ({
      name: String(row[props.nameKey ?? "name"]),
      value: Math.max(0, num(row[props.valueKey ?? "value"]) || 0),
      color: props.fillBy ? props.fillBy(row, i) : props.color === "palette" ? chartColor(i) : (props.color ?? "var(--chart-1)"),
      i,
    })),
  );
  const fmt = (v: number) => (props.formatValue ? props.formatValue(v) : formatNumber(v, locale()));
  return (
    <ItemChartFrame
      hover={hover}
      count={items().length}
      describe={(i) => (items()[i] ? `${items()[i].name}: ${fmt(items()[i].value)}` : "")}
      aria-label={props["aria-label"] ?? labels().radial}
      height={props.height}
      aspectRatio={props.aspectRatio}
      class={props.class}
    >
      {(size) => {
        const reveal = createReveal(() => size.width() > 0, () => props.animate);
        const outer = () => Math.min(size.width(), size.height()) / 2 - (props.showLabels === false ? 4 : 28);
        const inner = () => outer() * (props.innerRadius ?? 0.3);
        const x = createMemo(() =>
          scaleBand<number>()
            .domain(items().map((d) => d.i))
            .range([0, Math.PI * 2])
            .padding(0.12),
        );
        const y = createMemo(() =>
          scaleRadial()
            .domain([0, Math.max(1e-9, ...items().map((d) => d.value))])
            .range([inner(), outer()]),
        );
        const bar = (i: number, v: number, grow = 0) =>
          d3arc()
            .cornerRadius(2)({
              innerRadius: inner(),
              outerRadius: y()(v * reveal()) + grow,
              startAngle: x()(i) ?? 0,
              endAngle: (x()(i) ?? 0) + x().bandwidth(),
            }) ?? "";
        const mid = (i: number) => (x()(i) ?? 0) + x().bandwidth() / 2;
        const at = (i: number, r: number) => ({ x: Math.sin(mid(i)) * r, y: -Math.cos(mid(i)) * r });
        const cx = () => size.width() / 2;
        const cy = () => size.height() / 2;
        return (
          <>
            <svg width={size.width()} height={size.height()} class="absolute inset-0 block" aria-hidden="true">
              <g transform={`translate(${cx()},${cy()})`}>
                <For each={y().ticks(3).slice(1)}>{(t) => <circle r={y()(t)} fill="none" stroke={chartVars.grid} stroke-dasharray="3 3" />}</For>
                <For each={items()}>
                  {(d) => {
                    const on = () => hover.active() === d.i;
                    return (
                      <path
                        d={bar(d.i, d.value, on() ? 3 : 0)}
                        fill={d.color}
                        style={{ opacity: hover.active() == null || on() ? 1 : 0.35 }}
                        class="transition-opacity duration-quick ease-ash motion-reduce:transition-none"
                        onPointerEnter={() => hover.setActive(d.i)}
                      />
                    );
                  }}
                </For>
                <Show when={props.showLabels !== false}>
                  <For each={items()}>
                    {(d) => (
                      <text
                        x={at(d.i, outer() + 14).x}
                        y={at(d.i, outer() + 14).y}
                        text-anchor="middle"
                        dominant-baseline="middle"
                        class="fill-muted-foreground text-ui-2xs"
                      >
                        {d.name}
                      </text>
                    )}
                  </For>
                </Show>
              </g>
            </svg>
            <Show when={hover.active() != null && items()[hover.active()!]}>
              {(d) => {
                const p = () => at(d().i, y()(d().value));
                return (
                  <ItemTooltip x={cx() + p().x} y={cy() + p().y} width={size.width()}>
                    <span class="text-muted-foreground">{d().name}</span> <span class="font-medium tabular-nums">{fmt(d().value)}</span>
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
