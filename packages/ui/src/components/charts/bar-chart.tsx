import { CartesianChart, type CartesianChartProps, type CartesianRootOptions } from "./chart";

export { Bar, barPath, type BarProps } from "./bar";
export { Grid, type GridProps } from "./grid";
export { XAxis, YAxis, type XAxisProps, type YAxisProps } from "./axis";
export { ChartTooltip, ChartCrosshair, TooltipContent, type ChartTooltipProps, type TooltipRow } from "./tooltip";
export { ChartLegend, Legend, type ChartLegendProps, type LegendItem } from "./legend";

export type BarChartProps = CartesianChartProps;

const OPTIONS: CartesianRootOptions = {
  xKind: "band",
  defaultMargin: { top: 16, right: 16, bottom: 36, left: 44 },
  domainMode: "include-zero",
};

/**
 * Values per category as bars. Several `Bar`s sit side by side, or on top of each other with
 * `stacked`. Rows are keyed by `xDataKey` (default `"name"`).
 */
export function BarChart(props: BarChartProps) {
  return <CartesianChart {...props} options={OPTIONS} />;
}
