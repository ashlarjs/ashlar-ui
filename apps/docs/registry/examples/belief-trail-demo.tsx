import { BeliefTrail } from "@ashlar-ui/ui/components/belief-trail";
export default function Demo() {
  return (
    <div class="w-full min-w-0 max-w-lg">
      <BeliefTrail
        title="Belief Trail"
        data={[21, 36, 30, 41, 64, 58, 72, 83].map((value, i) => ({
          label: "Day " + (i + 1),
          value,
          reason: i % 2 ? "Confirmed by a second source" : "New evidence received",
        }))}
        format={(n) => n + "%"}
        threshold={50}
      />
    </div>
  );
}
