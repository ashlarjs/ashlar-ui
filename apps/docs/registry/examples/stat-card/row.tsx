import { StatCard, StatCardDelta, StatCardHeader, StatCardLabel, StatCardValue } from "@ashlar-ui/ui/components/stat-card";

const KPIS = [
  { label: "Users", value: "18,240", delta: 6.2 },
  { label: "Trials", value: "312", delta: 8.4 },
  { label: "MRR", value: "$48.2k", delta: 3.1 },
  { label: "Churn", value: "1.9%", delta: 0.4, invert: true },
];

export default function StatCardRow() {
  return (
    <div class="grid w-full grid-cols-2 gap-3 lg:grid-cols-4">
      {KPIS.map((k) => (
        <StatCard>
          <StatCardHeader>
            <StatCardLabel>{k.label}</StatCardLabel>
            <StatCardDelta value={k.delta} invert={k.invert} />
          </StatCardHeader>
          <StatCardValue>{k.value}</StatCardValue>
        </StatCard>
      ))}
    </div>
  );
}
