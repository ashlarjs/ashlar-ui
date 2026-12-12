import { createMemo, For, Show } from "solid-js";
import type { ScaleBand, ScaleLinear, ScaleTime } from "d3-scale";
import { chartVars, useChart } from "./chart";

export interface GridProps {
  /** Lines across at the value ticks. Default true. */
  horizontal?: boolean;
  /** Lines down at the x ticks. Default false. */
  vertical?: boolean;
  /** About how many rows. Default 5. */
  numTicksRows?: number;
  /** About how many columns. Default 8. */
  numTicksColumns?: number;
  /** Exact values for the rows. */
  rowTickValues?: number[];
  /** Value axis the rows follow. Default `"left"`. */
  yAxisId?: string;
  stroke?: string;
  /** Default `"4 4"`; pass `"0"` for solid lines. */
  strokeDasharray?: string;
  strokeOpacity?: number;
  /** Fade the rows out toward the left and right edges. Default true. */
  fadeHorizontal?: boolean;
  /** Draw a solid line at zero when the axis crosses it. Default true. */
  zeroLine?: boolean;
}

/** Guide lines behind the marks. Place it first so it draws underneath. */
export function Grid(props: GridProps) {
  const chart = useChart();
  const rows = createMemo(() => {
    const scale = chart.yScale(props.yAxisId);
    return props.rowTickValues ?? scale.ticks(props.numTicksRows ?? 5);
  });
  const columns = createMemo(() => {
    const scale = chart.xScale();
    if (chart.xKind === "band") {
      const band = scale as ScaleBand<string>;
      return band.domain().map((d) => (band(d) ?? 0) + band.bandwidth() / 2);
    }
    const s = scale as ScaleTime<number, number> | ScaleLinear<number, number>;
    return (s.ticks(props.numTicksColumns ?? 8) as (number | Date)[]).map((t) => s(t as number & Date));
  });
  const fadeId = () => `${chart.id}-grid-fade`;
  const fade = () => props.fadeHorizontal !== false;
  const stroke = () => props.stroke ?? chartVars.grid;
  const y = (v: number) => chart.yScale(props.yAxisId)(v);
  const domain = () => chart.yScale(props.yAxisId).domain();
  const crossesZero = () => props.zeroLine !== false && domain()[0] < 0 && domain()[1] > 0;

  return (
    <g data-slot="chart-grid" pointer-events="none">
      <Show when={fade()}>
        <defs>
          <linearGradient id={fadeId()} gradientUnits="userSpaceOnUse" x1={0} x2={chart.innerWidth()} y1={0} y2={0}>
            <stop offset="0%" stop-color={stroke()} stop-opacity={0} />
            <stop offset="10%" stop-color={stroke()} stop-opacity={1} />
            <stop offset="90%" stop-color={stroke()} stop-opacity={1} />
            <stop offset="100%" stop-color={stroke()} stop-opacity={0} />
          </linearGradient>
        </defs>
      </Show>
      <Show when={props.horizontal !== false}>
        <For each={rows()}>
          {(v) => (
            <line
              x1={0}
              x2={chart.innerWidth()}
              y1={y(v)}
              y2={y(v)}
              stroke={fade() ? `url(#${fadeId()})` : stroke()}
              stroke-opacity={props.strokeOpacity ?? 1}
              stroke-dasharray={props.strokeDasharray ?? "4 4"}
              shape-rendering="crispEdges"
            />
          )}
        </For>
      </Show>
      <Show when={props.vertical}>
        <For each={columns()}>
          {(cx) => (
            <line
              x1={cx}
              x2={cx}
              y1={0}
              y2={chart.innerHeight()}
              stroke={stroke()}
              stroke-opacity={props.strokeOpacity ?? 1}
              stroke-dasharray={props.strokeDasharray ?? "4 4"}
              shape-rendering="crispEdges"
            />
          )}
        </For>
      </Show>
      <Show when={crossesZero()}>
        <line x1={0} x2={chart.innerWidth()} y1={y(0)} y2={y(0)} stroke={chartVars.crosshair} shape-rendering="crispEdges" />
      </Show>
    </g>
  );
}
