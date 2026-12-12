import { Gauge } from "@ashlar-ui/ui/components/charts/gauge";

export default function GaugeDemo() {
  return (
    <div class="w-64 max-w-full">
      <Gauge
        value={63}
        label="Margin used"
        formatValue={(v) => `${Math.round(v)}%`}
        bands={[
          { to: 50, color: "var(--success)", label: "Comfortable" },
          { to: 80, color: "var(--warning)", label: "Elevated" },
          { to: 100, color: "var(--destructive)", label: "At limit" },
        ]}
      />
    </div>
  );
}
