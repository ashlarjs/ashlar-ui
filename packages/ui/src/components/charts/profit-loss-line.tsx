import { createMemo, Show } from "solid-js";
import { area as d3area, curveMonotoneX, line as d3line, type CurveFactory } from "d3-shape";
import { chartVars, isFiniteNumber, num, useChart, useChartHover, type Row } from "./chart";

export interface ProfitLossLineProps {
  /** Key of the running P&L. */
  dataKey: string;
  label?: string;
  /** Colour above the baseline. Default: the success colour. */
  positiveStroke?: string;
  /** Colour below the baseline. Default: the destructive colour. */
  negativeStroke?: string;
  /** Value that splits gains from losses. Default 0. */
  baseline?: number;
  /** Fill between the line and the baseline. Default true. */
  showArea?: boolean;
  /** Fill opacity next to the line. Default 0.28. */
  fillOpacity?: number;
  /** Default 2. */
  strokeWidth?: number;
  curve?: CurveFactory;
  yAxisId?: string;
  formatValue?: (value: number, row: Row) => string;
}

/** A P&L line that turns from the success colour to the destructive colour where it crosses the baseline. */
export function ProfitLossLine(props: ProfitLossLineProps) {
  const chart = useChart();
  const hover = useChartHover();
  const pos = () => props.positiveStroke ?? chartVars.positive;
  const neg = () => props.negativeStroke ?? chartVars.negative;
  const base = () => props.baseline ?? 0;
  chart.register(() => ({
    dataKey: props.dataKey,
    kind: "line",
    label: props.label,
    color: pos(),
    yAxisId: props.yAxisId,
    domainKeys: [],
    formatValue: props.formatValue,
    tooltipRows: (row: Row) => {
      const v = num(row[props.dataKey]);
      return [
        {
          label: props.label ?? props.dataKey,
          color: v >= base() ? pos() : neg(),
          value: isFiniteNumber(v) ? (props.formatValue ? props.formatValue(v, row) : chart.formatValue(v)) : "–",
        },
      ];
    },
  }));
  const id = () => `${chart.id}-pnl-${props.dataKey.replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const y = () => chart.yScale(props.yAxisId);
  // Where the baseline sits as a share of the plot height, for the hard colour stop.
  const split = createMemo(() => {
    const h = chart.innerHeight();
    return h > 0 ? Math.max(0, Math.min(1, y()(base()) / h)) : 0.5;
  });
  const rows = createMemo(() => chart.renderData().filter((d) => isFiniteNumber(num(d[props.dataKey]))));
  const linePath = createMemo(
    () =>
      d3line<Row>()
        .x((d) => chart.x(d))
        .y((d) => y()(num(d[props.dataKey])))
        .curve(props.curve ?? curveMonotoneX)(rows()) ?? "",
  );
  const areaPath = createMemo(
    () =>
      d3area<Row>()
        .x((d) => chart.x(d))
        .y0(() => y()(base()))
        .y1((d) => y()(num(d[props.dataKey])))
        .curve(props.curve ?? curveMonotoneX)(rows()) ?? "",
  );
  const dimmed = () => hover.index() != null;

  return (
    <g data-slot="chart-profit-loss-line" clip-path={`url(#${chart.id}-reveal)`}>
      <defs>
        <linearGradient id={`${id()}-stroke`} gradientUnits="userSpaceOnUse" x1={0} x2={0} y1={0} y2={chart.innerHeight()}>
          <stop offset={split()} stop-color={pos()} />
          <stop offset={split()} stop-color={neg()} />
        </linearGradient>
        <linearGradient id={`${id()}-fill`} gradientUnits="userSpaceOnUse" x1={0} x2={0} y1={0} y2={chart.innerHeight()}>
          <stop offset={0} stop-color={pos()} stop-opacity={props.fillOpacity ?? 0.28} />
          <stop offset={split()} stop-color={pos()} stop-opacity={0.02} />
          <stop offset={split()} stop-color={neg()} stop-opacity={0.02} />
          <stop offset={1} stop-color={neg()} stop-opacity={props.fillOpacity ?? 0.28} />
        </linearGradient>
      </defs>
      <Show when={props.showArea !== false}>
        <path d={areaPath()} fill={`url(#${id()}-fill)`} />
      </Show>
      <path
        d={linePath()}
        fill="none"
        stroke={`url(#${id()}-stroke)`}
        stroke-width={props.strokeWidth ?? 2}
        stroke-linecap="round"
        stroke-linejoin="round"
        stroke-opacity={dimmed() ? 0.85 : 1}
      />
    </g>
  );
}
