import { LatencyRange } from "@ashlar-ui/ui/components/latency-range";
export default function Demo() {
  return (
    <div class="w-full min-w-0 max-w-lg">
      <LatencyRange
        title="Latency Range"
        data={[21, 36, 30, 41, 64, 58, 72, 83].map((value, i) => ({
          label: "Day " + (i + 1),
          value,
          median: Math.round(value * 0.55),
        }))}
        format={(n) => n + " ms"}
        target={65}
      />
    </div>
  );
}
