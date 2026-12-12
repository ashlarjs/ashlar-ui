import { CartesianChart, type CartesianChartProps, type CartesianRootOptions } from "./chart";

export { Scatter, type ScatterProps } from "./scatter";
export { Grid, type GridProps } from "./grid";
export { XAxis, YAxis, type XAxisProps, type YAxisProps } from "./axis";
export { ChartTooltip, TooltipContent, type ChartTooltipProps, type TooltipRow } from "./tooltip";
export { ChartLegend, Legend, type ChartLegendProps, type LegendItem } from "./legend";

export type ScatterChartProps = CartesianChartProps;

const OPTIONS: CartesianRootOptions = {
  xKind: "linear",
  defaultMargin: { top: 16, right: 16, bottom: 36, left: 44 },
  domainMode: "floating",
};

/**
 * Two numbers per row as points, e.g. risk against return. The x values come from `xDataKey`
 * (default `"x"`). The pointer picks the nearest point; arrow keys step through rows in order.
 */
export function ScatterChart(props: ScatterChartProps) {
  return <CartesianChart {...props} options={OPTIONS} />;
}
