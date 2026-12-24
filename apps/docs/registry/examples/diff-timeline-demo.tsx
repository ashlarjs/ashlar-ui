import { DiffTimeline } from "@ashlar-ui/ui/components/diff-timeline";
export default function Demo() {
  return (
    <div class="w-full min-w-0 max-w-lg">
      <DiffTimeline
        title="Diff Timeline"
        data={[21, 36, 30, 41, 64, 58, 72, 83].map((value, i) => ({
          label: "Day " + (i + 1),
          value,
          removed: i % 2 ? value / 2 : 9,
          files: ["notes.md", "outline.md"],
        }))}
        format={(n) => n.toLocaleString("en")}
      />
    </div>
  );
}
