import { createMemo, For, Show } from "solid-js";
import { curveLinearClosed, lineRadial } from "d3-shape";
import { chartColor, chartVars, formatNumber, num, type Row } from "./chart";
import { createItemHover, createReveal, ItemChartFrame, ItemTooltip } from "./frame";
import { Legend } from "./legend";
import { useFormatLocale, useLabels } from "../locale-provider";

export interface RadarSeries {
  dataKey: string;
  label?: string;
  color?: string;
}

export interface RadarChartProps {
  /** One row per spoke, e.g. `{ metric: "Sharpe", core: 1.4, hedge: 0.9 }`. */
  data: readonly Row[];
  /** Key of the spoke name. Default `"axis"`. */
  axisKey?: string;
  series: RadarSeries[];
  /** Value at the rim. Default: the largest value. */
  max?: number;
  /** Number of grid rings. Default 4. */
  levels?: number;
  /** Fill opacity. Default 0.2. */
  fillOpacity?: number;
  showLegend?: boolean;
  formatValue?: (value: number) => string;
  animate?: boolean;
  height?: number;
  aspectRatio?: string;
  "aria-label"?: string;
  class?: string;
}

/** Several measures per series on spokes around a circle, e.g. two strategies' risk profiles. */
export function RadarChart(props: RadarChartProps) {
  const locale = useFormatLocale();
  const labels = useLabels("chart");
  const hover = createItemHover();
  const axisKey = () => props.axisKey ?? "axis";
  const series = createMemo(() => props.series.map((s, i) => ({ ...s, label: s.label ?? s.dataKey, color: s.color ?? chartColor(i) })));
  const max = createMemo(() => props.max ?? Math.max(1e-9, ...props.data.flatMap((row) => props.series.map((s) => num(row[s.dataKey]) || 0))));
  const fmt = (v: number) => (props.formatValue ? props.formatValue(v) : formatNumber(v, locale()));
  const describe = (i: number) => {
    const row = props.data[i];
    if (!row) return "";
    return `${String(row[axisKey()])}: ${series()
      .map((s) => `${s.label} ${fmt(num(row[s.dataKey]))}`)
      .join(", ")}`;
  };
  return (
    <ItemChartFrame
      hover={hover}
      count={props.data.length}
      describe={describe}
      aria-label={props["aria-label"] ?? labels().radar}
      height={props.height}
      aspectRatio={props.aspectRatio}
      class={props.class}
      footer={
        <Show when={props.showLegend !== false && series().length > 1}>
          <Legend align="center" items={series().map((s) => ({ key: s.dataKey, label: s.label, color: s.color }))} />
        </Show>
      }
    >
      {(size) => {
        const reveal = createReveal(() => size.width() > 0, () => props.animate);
        const n = () => props.data.length;
        const radius = () => Math.min(size.width(), size.height()) / 2 - 36;
        const angle = (i: number) => (i / n()) * Math.PI * 2;
        const point = (i: number, r: number) => ({ x: Math.sin(angle(i)) * r, y: -Math.cos(angle(i)) * r });
        const rings = () => Array.from({ length: props.levels ?? 4 }, (_, k) => (radius() * (k + 1)) / (props.levels ?? 4));
        const shape = (dataKey: string) =>
          lineRadial<Row>()
            .angle((_, i) => angle(i))
            .radius((d) => (Math.max(0, num(d[dataKey]) || 0) / max()) * radius() * reveal())
            .curve(curveLinearClosed)(props.data as Row[]) ?? "";
        const cx = () => size.width() / 2;
        const cy = () => size.height() / 2;
        function onMove(e: PointerEvent) {
          const r = (e.currentTarget as SVGElement).getBoundingClientRect();
          const x = e.clientX - r.left - cx();
          const y = e.clientY - r.top - cy();
          let a = Math.atan2(x, -y);
          if (a < 0) a += Math.PI * 2;
          hover.setActive(Math.round(a / ((Math.PI * 2) / n())) % n());
        }
        return (
          <>
            <svg width={size.width()} height={size.height()} class="absolute inset-0 block" aria-hidden="true" onPointerMove={onMove}>
              <g transform={`translate(${cx()},${cy()})`}>
                <For each={rings()}>
                  {(r) => (
                    <polygon
                      points={props.data.map((_, i) => `${point(i, r).x},${point(i, r).y}`).join(" ")}
                      fill="none"
                      stroke={chartVars.grid}
                    />
                  )}
                </For>
                <For each={props.data}>
                  {(row, i) => {
                    const end = () => point(i(), radius());
                    const label = () => point(i(), radius() + 16);
                    const on = () => hover.active() === i();
                    return (
                      <>
                        <line x1={0} y1={0} x2={end().x} y2={end().y} stroke={on() ? chartVars.crosshair : chartVars.grid} />
                        <text
                          x={label().x}
                          y={label().y}
                          text-anchor={Math.abs(label().x) < 4 ? "middle" : label().x > 0 ? "start" : "end"}
                          dominant-baseline="middle"
                          class={on() ? "fill-foreground text-ui-2xs font-medium" : "fill-muted-foreground text-ui-2xs"}
                        >
                          {String(row[axisKey()])}
                        </text>
                      </>
                    );
                  }}
                </For>
                <For each={series()}>
                  {(s) => (
                    <g>
                      <path d={shape(s.dataKey)} fill={s.color} fill-opacity={props.fillOpacity ?? 0.2} stroke={s.color} stroke-width={1.75} stroke-linejoin="round" />
                      <Show when={hover.active() != null}>
                        {(() => {
                          const p = () => point(hover.active()!, (Math.max(0, num(props.data[hover.active()!]?.[s.dataKey]) || 0) / max()) * radius());
                          return <circle cx={p().x} cy={p().y} r={3.5} fill={s.color} stroke={chartVars.surface} stroke-width={1.5} />;
                        })()}
                      </Show>
                    </g>
                  )}
                </For>
              </g>
            </svg>
            <Show when={hover.active() != null && props.data[hover.active()!]}>
              {(row) => {
                const p = () => point(hover.active()!, radius() * 0.5);
                return (
                  <ItemTooltip x={cx() + p().x} y={cy() + p().y} width={size.width()}>
                    <div class="mb-1 font-medium">{String(row()[axisKey()])}</div>
                    <For each={series()}>
                      {(s) => (
                        <div class="flex items-center justify-between gap-4">
                          <span class="flex items-center gap-1.5 text-muted-foreground">
                            <span class="size-2 rounded-full" style={{ "background-color": s.color }} />
                            {s.label}
                          </span>
                          <span class="font-medium tabular-nums">{fmt(num(row()[s.dataKey]))}</span>
                        </div>
                      )}
                    </For>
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
