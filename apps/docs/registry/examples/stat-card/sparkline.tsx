import { StatCard, StatCardFooter, StatCardHint, StatCardLabel, StatCardSparkline, StatCardValue } from "@ashlar-ui/ui/components/stat-card";

export default function StatCardSparklineOnly() {
  return (
    <StatCard class="w-64">
      <StatCardLabel>p95 latency</StatCardLabel>
      <StatCardValue>182 ms</StatCardValue>
      <StatCardFooter>
        <StatCardHint>Last 24 hours</StatCardHint>
        <StatCardSparkline values={[210, 198, 205, 190, 176, 188, 181, 179, 182]} />
      </StatCardFooter>
    </StatCard>
  );
}
