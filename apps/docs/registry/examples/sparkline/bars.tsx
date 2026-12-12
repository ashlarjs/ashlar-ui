import { Sparkline } from "@ashlar-ui/ui/components/charts/sparkline";

const daily = [420, -180, 260, 510, -90, -340, 180, 620, 140, -220, 380, 290, -60, 450];

export default function SparklineBars() {
  return (
    <div class="w-56">
      <Sparkline data={daily} variant="bar" height={40} aria-label="Daily P&L, last 14 sessions" formatValue={(v) => `$${v}`} />
    </div>
  );
}
