import { createMemo, For, Show } from "solid-js";
import { arc as d3arc, pie as d3pie, type PieArcDatum } from "d3-shape";
import { chartColor, formatNumber, num, type Row } from "./chart";
import { createItemHover, createReveal, ItemChartFrame, ItemTooltip } from "./frame";
import { Legend } from "./legend";
import { useFormatLocale, useLabels } from "../locale-provider";

export interface PieChartProps {
  /** One row per slice. */
  data: readonly Row[];
  /** Default `"name"`. */
  nameKey?: string;
  /** Default `"value"`. */
  valueKey?: string;
  /** Key of a per-row colour. Default: the chart palette in order. */
  colorKey?: string;
  /** Hole size as a share of the radius: 0 for a pie, about 0.6 for a donut. Default 0.62. */
  innerRadius?: number;
  /** Gap between slices in radians. Default 0.012. */
  padAngle?: number;
  /** Default 4. */
  cornerRadius?: number;
  /** Text in the hole when nothing is hovered. Default: the total. */
  centerLabel?: string;
  /** Caption under the centre figure. Default `"Total"`. */
  centerCaption?: string;
  /** Default true. */
  showLegend?: boolean;
  /** Sort slices largest first. Default false: data order. */
  sort?: boolean;
  formatValue?: (value: number) => string;
  /** Play the sweep on first paint. Default true. */
  animate?: boolean;
  height?: number;
  aspectRatio?: string;
  "aria-label"?: string;
  class?: string;
}

type Slice = { name: string; value: number; color: string; i: number };

/** Parts of a whole as slices; with `innerRadius` it becomes a donut with the total in the middle. */
export function PieChart(props: PieChartProps) {
  const locale = useFormatLocale();
  const labels = useLabels("chart");
  const hover = createItemHover();
  const nameKey = () => props.nameKey ?? "name";
  const valueKey = () => props.valueKey ?? "value";
  const items = createMemo<Slice[]>(() =>
    props.data.map((row, i) => ({
      name: String(row[nameKey()]),
      value: Math.max(0, num(row[valueKey()]) || 0),
      color: (props.colorKey && (row[props.colorKey] as string)) || chartColor(i),
      i,
    })),
  );
  const total = createMemo(() => items().reduce((s, d) => s + d.value, 0));
  const fmt = (v: number) => (props.formatValue ? props.formatValue(v) : formatNumber(v, locale()));
  const pct = (v: number) => `${total() ? ((v / total()) * 100).toFixed(1) : "0"}%`;
  const describe = (i: number) => {
    const d = items()[i];
    return d ? `${d.name}: ${fmt(d.value)}, ${pct(d.value)}` : "";
  };

  return (
    <ItemChartFrame
      hover={hover}
      count={items().length}
      describe={describe}
      aria-label={props["aria-label"] ?? labels().pie}
      height={props.height}
      aspectRatio={props.aspectRatio}
      class={props.class}
      footer={
        <Show when={props.showLegend !== false}>
          <Legend
            align="center"
            items={items().map((d) => ({ key: String(d.i), label: d.name, color: d.color, value: pct(d.value) }))}
            onFocusItem={(k) => hover.setActive(k == null ? null : Number(k))}
          />
        </Show>
      }
    >
      {(size) => {
        const reveal = createReveal(() => size.width() > 0, () => props.animate);
        const radius = () => Math.min(size.width(), size.height()) / 2 - 8;
        const inner = () => radius() * (props.innerRadius ?? 0.62);
        const arcs = createMemo(() => {
          const gen = d3pie<Slice>().value((d) => d.value);
          if (props.sort) gen.sort((a: Slice, b: Slice) => b.value - a.value);
          else gen.sort(null);
          gen
            .padAngle(props.padAngle ?? 0.012)
            .endAngle(Math.PI * 2 * reveal());
          return gen(items());
        });
        const path = (a: PieArcDatum<{ value: number }>, grow: boolean) =>
          d3arc<PieArcDatum<{ value: number }>>()
            .innerRadius(inner())
            .outerRadius(radius() + (grow ? 6 : 0))
            .cornerRadius(props.cornerRadius ?? 4)(a) ?? "";
        const activeItem = () => {
          const i = hover.active();
          return i == null ? null : items()[i];
        };
        return (
          <>
            <svg width={size.width()} height={size.height()} class="absolute inset-0 block overflow-visible" aria-hidden="true">
              <g transform={`translate(${size.width() / 2},${size.height() / 2})`}>
                <For each={arcs()}>
                  {(a) => {
                    const on = () => hover.active() === a.data.i;
                    return (
                      <path
                        d={path(a, on())}
                        fill={a.data.color}
                        style={{ opacity: hover.active() == null || on() ? 1 : 0.35 }}
                        class="transition-opacity duration-quick ease-ash motion-reduce:transition-none"
                        onPointerEnter={() => hover.setActive(a.data.i)}
                      />
                    );
                  }}
                </For>
              </g>
            </svg>
            <Show when={inner() <= 24 && hover.active() != null && arcs()[hover.active()!]}>
              {(a) => {
                const c = () => d3arc<PieArcDatum<Slice>>().innerRadius(0).outerRadius(radius()).centroid(a());
                return (
                  <ItemTooltip x={size.width() / 2 + c()[0]} y={size.height() / 2 + c()[1]} width={size.width()}>
                    <span class="text-muted-foreground">{a().data.name}</span>{" "}
                    <span class="font-medium tabular-nums">
                      {fmt(a().data.value)} · {pct(a().data.value)}
                    </span>
                  </ItemTooltip>
                );
              }}
            </Show>
            <Show when={inner() > 24}>
              <div class="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
                <span class="text-ui-lg font-semibold text-foreground tabular-nums">
                  {activeItem() ? fmt(activeItem()!.value) : (props.centerLabel ?? fmt(total()))}
                </span>
                <span class="max-w-[60%] truncate text-ui-xs text-muted-foreground">
                  {activeItem() ? `${activeItem()!.name} · ${pct(activeItem()!.value)}` : (props.centerCaption ?? labels().total)}
                </span>
              </div>
            </Show>
          </>
        );
      }}
    </ItemChartFrame>
  );
}
