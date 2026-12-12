import { CartesianChart, type CartesianChartProps, type CartesianRootOptions } from "./chart";

export { Line, type LineProps, type FadeEdges } from "./line";
export { Grid, type GridProps } from "./grid";
export { XAxis, YAxis, type XAxisProps, type YAxisProps } from "./axis";
export { ChartTooltip, ChartCrosshair, TooltipContent, type ChartTooltipProps, type TooltipRow } from "./tooltip";
export { ChartLegend, Legend, type ChartLegendProps, type LegendItem } from "./legend";

export type LineChartProps = CartesianChartProps;

const OPTIONS: CartesianRootOptions = {
  xKind: "time",
  defaultMargin: { top: 16, right: 16, bottom: 36, left: 44 },
  domainMode: "zero",
};

/**
 * A time series as one or more lines. Compose it from parts:
 * `<LineChart data={rows}><Grid /><Line dataKey="equity" /><XAxis /><YAxis /><ChartTooltip /></LineChart>`.
 */
export function LineChart(props: LineChartProps) {
  return <CartesianChart {...props} options={OPTIONS} />;
}
