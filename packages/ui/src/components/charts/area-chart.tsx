import { CartesianChart, type CartesianChartProps, type CartesianRootOptions } from "./chart";

export { Area, type AreaProps } from "./area";
export { Line, type LineProps } from "./line";
export { Grid, type GridProps } from "./grid";
export { XAxis, YAxis, type XAxisProps, type YAxisProps } from "./axis";
export { ChartTooltip, ChartCrosshair, TooltipContent, type ChartTooltipProps, type TooltipRow } from "./tooltip";
export { ChartLegend, Legend, type ChartLegendProps, type LegendItem } from "./legend";

export type AreaChartProps = CartesianChartProps;

const OPTIONS: CartesianRootOptions = {
  xKind: "time",
  defaultMargin: { top: 16, right: 16, bottom: 36, left: 44 },
  domainMode: "zero",
};

/** A time series as filled areas; pass `stacked` to pile series on top of each other. */
export function AreaChart(props: AreaChartProps) {
  return <CartesianChart {...props} options={OPTIONS} />;
}
