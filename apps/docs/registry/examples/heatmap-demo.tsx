import { Heatmap } from "@ashlar-ui/ui/components/charts/heatmap";

function rng(seed: number) {
  let s = seed;
  return () => ((s = (s * 16807) % 2147483647) / 2147483647) - 0.5;
}

const r = rng(17);
const data: { date: Date; value: number }[] = [];
for (let i = 0; i < 182; i++) {
  const date = new Date(2026, 0, 5 + i);
  const day = date.getDay();
  if (day === 0 || day === 6) continue; // markets closed
  data.push({ date, value: Math.round(r() * 4000 + 250) });
}

const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0, signDisplay: "exceptZero" });

export default function HeatmapDemo(props: { gap?: number } = {}) {
  return (
    <div class="w-[40rem] max-w-full">
      <Heatmap gap={props.gap} data={data} scale="diverging" aria-label="Daily P&L, January to June" formatValue={(v) => usd.format(v)} />
    </div>
  );
}
