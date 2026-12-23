import { CriticalPath } from "@ashlar-ui/ui/components/critical-path";
export default function Demo() {
  return (
    <div class="mx-auto w-full min-w-0 max-w-3xl">
      <CriticalPath
        hint="Drag a span or use ← and → to change its duration."
        title="Paper review · Critical path"
        format={(v) => Number(v.toFixed(1)) + "s"}
        reset="Reset"
        spans={[
          { id: "0", label: "Extract text", start: 0, duration: 12, lane: "Reader", parents: [] },
          {
            id: "1",
            label: "Find diagrams",
            start: 12,
            duration: 21,
            lane: "Vision",
            parents: ["0"],
          },
          {
            id: "2",
            label: "Group questions",
            start: 12,
            duration: 14,
            lane: "Editor",
            parents: ["0"],
          },
          {
            id: "3",
            label: "Check labels",
            start: 33,
            duration: 13,
            lane: "Reviewer",
            parents: ["1"],
          },
          {
            id: "4",
            label: "Verify answers",
            start: 26,
            duration: 24,
            lane: "Grader",
            parents: ["2"],
          },
          {
            id: "5",
            label: "Apply layout",
            start: 50,
            duration: 16,
            lane: "Editor",
            parents: ["3", "4"],
          },
          { id: "6", label: "Export", start: 66, duration: 6, lane: "Writer", parents: ["5"] },
        ]}
      />
    </div>
  );
}
