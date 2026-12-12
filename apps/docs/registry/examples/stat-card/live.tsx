import { createSignal, onCleanup } from "solid-js";
import { StatCard, StatCardDelta, StatCardFooter, StatCardHeader, StatCardHint, StatCardLabel, StatCardSparkline, StatCardValue } from "@ashlar-ui/ui/components/stat-card";

export default function StatCardLive() {
  const [series, setSeries] = createSignal([40, 42, 41, 44, 46, 45, 48, 47]);
  const timer = setInterval(() => setSeries((s) => [...s.slice(1), Math.max(30, s[s.length - 1] + Math.round(Math.random() * 6 - 2.5))]), 1500);
  onCleanup(() => clearInterval(timer));
  const last = () => series()[series().length - 1];
  const delta = () => Math.round(((last() - series()[0]) / series()[0]) * 1000) / 10;
  return (
    <StatCard class="w-64">
      <StatCardHeader>
        <StatCardLabel>Active sessions</StatCardLabel>
        <StatCardDelta value={delta()} />
      </StatCardHeader>
      <StatCardValue class="tabular-nums">{last()}</StatCardValue>
      <StatCardFooter>
        <StatCardHint>Updates every 1.5 s</StatCardHint>
        <StatCardSparkline values={series()} />
      </StatCardFooter>
    </StatCard>
  );
}
