import { Heatmap } from "@ashlar-ui/ui/components/charts/heatmap";

function rng(seed: number) {
  let s = seed;
  return () => ((s = (s * 16807) % 2147483647) / 2147483647) - 0.5;
}

const r = rng(29);
const data = Array.from({ length: 120 }, (_, i) => ({ date: new Date(2026, 5, 1 + i), value: Math.max(0, Math.round((r() + 0.3) * 14)) }));

export default function SequentialHeatmap() {
  return (
    <div class="w-[32rem] max-w-full">
      <Heatmap data={data} weekStart={0} aria-label="Trades placed per day, June to September" formatValue={(v) => `${v} trades`} />
    </div>
  );
}
