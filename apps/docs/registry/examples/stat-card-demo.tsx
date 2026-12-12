import {
  StatCard,
  StatCardDelta,
  StatCardFooter,
  StatCardHeader,
  StatCardHint,
  StatCardLabel,
  StatCardSparkline,
  StatCardValue,
} from "@ashlar-ui/ui/components/stat-card";

export default function StatCardDemo() {
  return (
    <div class="grid w-full max-w-xl gap-3 sm:grid-cols-2">
      <StatCard>
        <StatCardHeader>
          <StatCardLabel>Monthly revenue</StatCardLabel>
          <StatCardDelta value={12.4} />
        </StatCardHeader>
        <StatCardValue>$48,210</StatCardValue>
        <StatCardFooter>
          <StatCardHint>vs. last 30 days</StatCardHint>
          <StatCardSparkline values={[31, 34, 33, 38, 41, 40, 45, 48]} />
        </StatCardFooter>
      </StatCard>
      <StatCard>
        <StatCardHeader>
          <StatCardLabel>Churn</StatCardLabel>
          <StatCardDelta value={0.8} invert />
        </StatCardHeader>
        <StatCardValue>3.1%</StatCardValue>
        <StatCardFooter>
          <StatCardHint>vs. last 30 days</StatCardHint>
          <StatCardSparkline values={[2.2, 2.4, 2.3, 2.6, 2.9, 2.8, 3.1]} />
        </StatCardFooter>
      </StatCard>
    </div>
  );
}
