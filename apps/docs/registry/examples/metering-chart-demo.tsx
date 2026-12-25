import { MeteringChart } from "@ashlar-ui/ui/components/metering-chart";
export default function Demo() {
  return (
    <div class="w-full min-w-0 max-w-lg">
      <MeteringChart
        title="Metering Chart"
        data={[21, 36, 30, 41, 64, 58, 72, 83].map((value, i) => ({
          label: "Day " + (i + 1),
          value,
        }))}
        format={(n) => n.toLocaleString("en")}
        liveLabel="Live"
      />
    </div>
  );
}
