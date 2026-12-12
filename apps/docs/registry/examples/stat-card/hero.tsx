import { StatCard, StatCardFooter, StatCardHint, StatCardLabel, StatCardValue } from "@ashlar-ui/ui/components/stat-card";

const TILES = [
  { label: "Wins", value: "142", hint: "58%" },
  { label: "Losses", value: "103", hint: "42%" },
];

/** A trading summary: one hero P&L, its sign carried by colour, with the counts beside it kept quiet. */
export default function StatCardHero() {
  return (
    <div class="grid w-full max-w-2xl gap-3 sm:grid-cols-[1.4fr_1fr]">
      <StatCard class="min-h-44">
        <StatCardLabel>Net P&amp;L · December</StatCardLabel>
        <StatCardValue size="hero" tone="positive">
          +$12,480.35
        </StatCardValue>
        <StatCardFooter class="justify-center gap-4">
          <StatCardHint>Fees $412.80</StatCardHint>
          <StatCardHint>PF 2.14</StatCardHint>
          <StatCardHint>Expect +$50.94</StatCardHint>
        </StatCardFooter>
      </StatCard>
      <div class="grid grid-cols-2 gap-3 sm:grid-cols-1">
        {TILES.map((t) => (
          <StatCard>
            <StatCardLabel>{t.label}</StatCardLabel>
            <StatCardValue size="lg">{t.value}</StatCardValue>
            <StatCardHint>{t.hint} of closed trades</StatCardHint>
          </StatCard>
        ))}
      </div>
    </div>
  );
}
