import { createMemo, For } from "solid-js";
import { chartVars, num, useChart, type Row } from "./chart";
import { Bar } from "./bar";
import { useLabels } from "../locale-provider";

export interface WaterfallRow extends Row {
  /** Running start of the step. */
  waterfallBase: number;
  /** Running end of the step. */
  waterfallEnd: number;
  /** The step's own change (or the total for total rows). */
  waterfallDelta: number;
  waterfallKind: "up" | "down" | "total";
}

/**
 * Turns changes into floating steps: each row starts where the last ended. Rows whose `totalKey`
 * is true draw from zero to the running total instead.
 */
export function waterfallData<T extends Row>(rows: readonly T[], options: { valueKey?: string; totalKey?: string } = {}): (T & WaterfallRow)[] {
  const valueKey = options.valueKey ?? "value";
  const totalKey = options.totalKey ?? "total";
  let running = 0;
  return rows.map((row) => {
    if (row[totalKey]) {
      return { ...row, waterfallBase: 0, waterfallEnd: running, waterfallDelta: running, waterfallKind: "total" as const };
    }
    const delta = num(row[valueKey]) || 0;
    const base = running;
    running += delta;
    return { ...row, waterfallBase: base, waterfallEnd: running, waterfallDelta: delta, waterfallKind: delta >= 0 ? ("up" as const) : ("down" as const) };
  });
}

export interface WaterfallProps {
  label?: string;
  positiveFill?: string;
  negativeFill?: string;
  totalFill?: string;
  /** Dashed lines joining each step to the next. Default true. */
  connectors?: boolean;
  radius?: number;
  formatValue?: (value: number) => string;
}

/** Floating steps from `waterfallData`, inside a `BarChart`. */
export function Waterfall(props: WaterfallProps) {
  const labels = useLabels("chart");
  const chart = useChart();
  const fill = (row: Row) => {
    const kind = row.waterfallKind as WaterfallRow["waterfallKind"];
    if (kind === "total") return props.totalFill ?? "var(--chart-8)";
    return kind === "up" ? (props.positiveFill ?? chartVars.positive) : (props.negativeFill ?? chartVars.negative);
  };
  const links = createMemo(() => {
    if (props.connectors === false) return [];
    const data = chart.data();
    const y = chart.yScale();
    const half = chart.bandwidth() / 2;
    return data.slice(0, -1).map((row, i) => {
      const next = data[i + 1];
      const level = y(num(row.waterfallEnd));
      return { x1: chart.x(row) + half, x2: chart.x(next) - half, y: level };
    });
  });
  return (
    <>
      <Bar
        dataKey="waterfallEnd"
        baseKey="waterfallBase"
        label={props.label ?? labels().change}
        fillBy={fill}
        radius={props.radius ?? 2}
        formatValue={(_, row) => {
          const d = num(row.waterfallDelta);
          const f = props.formatValue ?? ((v: number) => chart.formatValue(v));
          return row.waterfallKind === "total" ? f(d) : `${d >= 0 ? "+" : ""}${f(d)}`;
        }}
      />
      <g data-slot="chart-waterfall-connectors" pointer-events="none" style={{ opacity: chart.reveal() }}>
        <For each={links()}>
          {(l) => <line x1={l.x1} x2={l.x2} y1={l.y} y2={l.y} stroke={chartVars.crosshair} stroke-dasharray="3 3" shape-rendering="crispEdges" />}
        </For>
      </g>
    </>
  );
}
