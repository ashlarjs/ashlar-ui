import { Sparkline } from "@ashlar-ui/ui/components/charts/sparkline";

function rng(seed: number) {
  let s = seed;
  return () => ((s = (s * 16807) % 2147483647) / 2147483647) - 0.5;
}

function series(seed: number, drift: number) {
  const r = rng(seed);
  let v = 100;
  return Array.from({ length: 40 }, () => +(v *= 1 + drift + r() * 0.04).toFixed(2));
}

const rows = [
  { symbol: "ALPHA", data: series(4, 0.004) },
  { symbol: "BRAVO", data: series(8, -0.003) },
  { symbol: "CHARLIE", data: series(15, 0.001) },
];

export default function SparklineDemo() {
  return (
    <div class="flex w-80 max-w-full flex-col divide-y divide-border">
      {rows.map((row) => {
        const last = row.data[row.data.length - 1];
        const change = ((last - row.data[0]) / row.data[0]) * 100;
        return (
          <div class="flex items-center gap-4 py-2.5">
            <span class="w-20 text-ui font-medium">{row.symbol}</span>
            <Sparkline data={row.data} aria-label={`${row.symbol}, 40 sessions`} class="flex-1" />
            <span class={`w-16 text-right text-ui tabular-nums ${change >= 0 ? "text-success-text" : "text-destructive-text"}`}>
              {change >= 0 ? "+" : ""}
              {change.toFixed(1)}%
            </span>
          </div>
        );
      })}
    </div>
  );
}
