import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: [
    "A row of KPIs at the top of a dashboard.",
    "A headline result, such as a period's net P&L, with `size=\"hero\"`.",
  ],
  whenNotToUse: [
    "A full chart: use the chart components.",
    "A quota: use `UsageMeter`.",
  ],
  accessibility: [
    'The delta reads as "up 12.4%" or "down 0.8%", not as an arrow.',
    "The sparkline is hidden from screen readers; put the trend in the hint if it matters.",
  ],
  usage: {
    imports: `import { StatCard, StatCardDelta, StatCardHeader, StatCardLabel, StatCardValue } from "@/components/ui/stat-card"`,
    code: `<StatCard>
  <StatCardHeader>
    <StatCardLabel>MRR</StatCardLabel>
    <StatCardDelta value={12.4} />
  </StatCardHeader>
  <StatCardValue>$48,210</StatCardValue>
</StatCard>`,
  },
  examples: [
    { id: "row", title: "A row of KPIs", description: "Four cards across, the usual top of a dashboard." },
    { id: "sparkline", title: "Sparkline only", description: "Drop the delta when the trend line says enough." },
    { id: "hero", title: "Hero number", description: "One headline value per card, larger and centred; `tone` colours a signed amount like P&L." },
    { id: "live", title: "Your own data", description: "Values are plain props, so a signal or a query result drives them directly." },
  ],
  api: [
    {
      name: "StatCard",
      props: [],
    },
    {
      name: "StatCardHeader",
      props: [],
    },
    {
      name: "StatCardLabel",
      props: [],
    },
    {
      name: "StatCardValue",
      props: [
        {
          name: "size",
          type: '"default" | "lg" | "hero"',
          default: '"default"',
          description: "`lg` for a tile's single number; `hero` for the one headline number on a card, centred in the space left.",
        },
        {
          name: "tone",
          type: '"positive" | "negative"',
          description: "Colours a signed amount by its sign (P&L, net flow). Leave it off for counts and totals; their change goes in the delta. A hero value also gets a soft halo.",
        },
      ],
    },
    {
      name: "StatCardDelta",
      props: [
        {
          name: "value",
          type: "number",
          description: "Change as a number; its sign sets the arrow.",
          required: true,
        },
        {
          name: "unit",
          type: "string",
          default: '"%"',
          description: "Unit after the number.",
        },
        {
          name: "invert",
          type: "boolean",
          description: "A rise is bad (churn, errors, latency).",
        },
        {
          name: "precision",
          type: "number",
          default: "1",
          description: "Decimal places.",
        },
      ],
    },
    {
      name: "StatCardFooter",
      props: [],
    },
    {
      name: "StatCardHint",
      props: [],
    },
    {
      name: "StatCardSparkline",
      extends: "svg",
      props: [
        {
          name: "values",
          type: "number[]",
          description: "The trend, oldest first.",
          required: true,
        },
      ],
    },
  ],
} satisfies ComponentDoc;
