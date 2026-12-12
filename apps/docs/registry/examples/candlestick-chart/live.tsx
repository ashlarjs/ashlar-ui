import { createSignal, onSettled } from "solid-js";
import { Candlestick, CandlestickChart, ChartTooltip, Grid, XAxis, YAxis } from "@ashlar-ui/ui/components/charts/candlestick-chart";

type Bar = { date: Date; open: number; high: number; low: number; close: number };

const BARS = 48;
const BAR_MS = 5 * 60_000;
/** A new candle opens every few ticks; the ticks in between move the live one. */
const TICKS_PER_BAR = 4;

function seedSession(): Bar[] {
  let seed = 20261207;
  const rnd = () => ((seed = (seed * 1664525 + 1013904223) % 4294967296), seed / 4294967296);
  const start = Date.now() - BARS * BAR_MS;
  let price = 21_400;
  return Array.from({ length: BARS }, (_, i) => {
    const open = price;
    const close = open + (i < 18 ? 1 : i < 30 ? -5 : 6) + (rnd() - 0.5) * 22;
    price = close;
    return { date: new Date(start + i * BAR_MS), open, close, high: Math.max(open, close) + 2 + rnd() * 9, low: Math.min(open, close) - 2 - rnd() * 9 };
  });
}

const fmt = (v: number) => v.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const fmtTime = (v: unknown) => (v as Date).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });

/**
 * Streaming bars: the data is a signal, so a feed only has to replace the array. Ticking pauses while
 * the tab is hidden and never starts under reduced motion.
 */
export default function CandlestickChartLive() {
  const [bars, setBars] = createSignal(seedSession());
  let ticks = 0;

  onSettled(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = setInterval(() => {
      if (document.hidden) return;
      setBars((prev) => {
        const last = prev[prev.length - 1]!;
        // Drift back toward the window's middle so a demo tape never walks off the plot.
        const mid = (Math.max(...prev.map((b) => b.high)) + Math.min(...prev.map((b) => b.low))) / 2;
        const close = last.close + (Math.random() - 0.5) * 14 + (mid - last.close) * 0.02;
        if (++ticks % TICKS_PER_BAR === 0) {
          const open = last.close;
          return [...prev.slice(1), { date: new Date(last.date.getTime() + BAR_MS), open, close, high: Math.max(open, close) + 2, low: Math.min(open, close) - 2 }];
        }
        return [...prev.slice(0, -1), { ...last, close, high: Math.max(last.high, close), low: Math.min(last.low, close) }];
      });
    }, 1000);
    return () => clearInterval(id);
  });

  return (
    <div class="w-[40rem] max-w-full">
      <CandlestickChart data={bars()} aria-label="Live five-minute candles" formatValue={fmt} formatX={fmtTime} animate={false}>
        <Grid />
        <Candlestick />
        <XAxis formatTick={fmtTime} />
        <YAxis orientation="right" formatValue={(v) => Math.round(v).toLocaleString("en-US")} />
        <ChartTooltip
          showDots={false}
          rows={(row) => [
            { label: "Open", value: fmt(row.open as number) },
            { label: "High", value: fmt(row.high as number) },
            { label: "Low", value: fmt(row.low as number) },
            { label: "Close", value: fmt(row.close as number) },
          ]}
        />
      </CandlestickChart>
    </div>
  );
}
