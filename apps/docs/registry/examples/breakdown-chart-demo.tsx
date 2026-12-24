import { BreakdownChart } from "@ashlar-ui/ui/components/breakdown-chart";
export default function Demo() {
  return (
    <div class="w-full min-w-0 max-w-lg">
      <BreakdownChart
        title="Review activity"
        axes={{
          measure: "Measure",
          slice: "Group by",
          segment: "Break down by",
          groups: "Weekday",
          segments: "Task",
        }}
        measures={["Calls", "Cost"]}
        segments={["Research", "Writing", "Review"]}
        groups={["Mon", "Tue", "Wed", "Thu", "Fri"].map((label, i) => ({
          label,
          values: [
            [10 + 4 * i, 24 - 2 * i, 6 + 2 * i],
            [5 + i, 3 * i, 3 + i],
          ],
        }))}
        format={(n) => n.toLocaleString("en")}
      />
    </div>
  );
}
