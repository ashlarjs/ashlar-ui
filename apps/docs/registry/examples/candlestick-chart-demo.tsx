import { Bar, Candlestick, CandlestickChart, ChartTooltip, Grid, XAxis, YAxis } from "@ashlar-ui/ui/components/charts/candlestick-chart";

function rng(seed: number) {
  let s = seed;
  return () => ((s = (s * 16807) % 2147483647) / 2147483647) - 0.5;
}

const r = rng(42);
let close = 184;
const data = Array.from({ length: 48 }, (_, i) => {
  const open = close;
  close = +(open * (1 + r() * 0.05)).toFixed(2);
  const high = +(Math.max(open, close) * (1 + Math.abs(r()) * 0.02)).toFixed(2);
  const low = +(Math.min(open, close) * (1 - Math.abs(r()) * 0.02)).toFixed(2);
  return { date: new Date(2026, 8, 1 + i), open, high, low, close, volume: Math.round(800_000 + (r() + 0.5) * 1_400_000) };
});

export default function CandlestickChartDemo() {
  return (
    <div class="w-[40rem] max-w-full">
      <CandlestickChart
        data={data}
        aria-label="Daily candles with volume, September to October"
        formatValue={(v) => v.toLocaleString("en-US", { maximumFractionDigits: 2 })}
        yDomains={{ volume: ([, hi]) => [0, hi * 4] }}
      >
        <Grid />
        <Bar dataKey="volume" label="Volume" yAxisId="volume" fill="var(--fill-strong)" radius={1} tooltip={false} />
        <Candlestick />
        <XAxis />
        <YAxis orientation="right" />
        <ChartTooltip showDots={false} />
      </CandlestickChart>
    </div>
  );
}
