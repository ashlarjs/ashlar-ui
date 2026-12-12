import { ChartTooltip, Grid, LineChart, XAxis, YAxis } from "@ashlar-ui/ui/components/charts/line-chart";
import { ParticleLine } from "@ashlar-ui/ui/components/charts/particle-line";

// A seeded walk: the same curve on every render.
let seed = 23;
const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647) - 0.5;
let nav = 1_000_000;
const data = Array.from({ length: 90 }, (_, i) => {
  nav *= 1 + 0.0018 + rand() * 0.018;
  return { date: new Date(2026, 6, 1 + i), nav: Math.round(nav) };
});

const millions = (n: number, digits: number) => `$${(n / 1e6).toFixed(digits)}M`;

export default function ParticleLineDemo() {
  return (
    <div class="w-[40rem] max-w-full">
      <LineChart data={data} yDomainMode="floating" aria-label="Fund net asset value, July to September" formatValue={(n) => millions(n, 2)}>
        <Grid />
        <ParticleLine dataKey="nav" label="NAV" />
        <XAxis />
        <YAxis formatValue={(n) => millions(n, 1)} />
        <ChartTooltip />
      </LineChart>
    </div>
  );
}
