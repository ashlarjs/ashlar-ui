import { CartesianChart, type CartesianChartProps, type CartesianRootOptions } from "./chart";

export { Area, type AreaProps } from "./area";
export { Bar, type BarProps } from "./bar";
export { Line, type LineProps } from "./line";
export { ProfitLossLine, type ProfitLossLineProps } from "./profit-loss-line";
export { Grid, type GridProps } from "./grid";
export { XAxis, YAxis, type XAxisProps, type YAxisProps } from "./axis";
export { ChartTooltip, ChartCrosshair, TooltipContent, type ChartTooltipProps, type TooltipRow } from "./tooltip";
export { ChartLegend, Legend, type ChartLegendProps, type LegendItem } from "./legend";

export type ComposedChartProps = CartesianChartProps;

const OPTIONS: CartesianRootOptions = {
  xKind: "time",
  defaultMargin: { top: 16, right: 48, bottom: 36, left: 44 },
  domainMode: "zero",
};

/**
 * Bars, lines and areas on one time axis, e.g. daily P&L bars under a cumulative line. Give series
 * different `yAxisId`s to plot them on their own scales, and label each with a `YAxis`.
 */
export function ComposedChart(props: ComposedChartProps) {
  return <CartesianChart {...props} options={OPTIONS} />;
}
