import { TraceWaterfall } from "@ashlar-ui/ui/components/trace-waterfall";
export default function Demo() {
  return (
    <div class="mx-auto w-full min-w-0 max-w-3xl">
      <TraceWaterfall
        hint="Select a call to see its duration."
        title="Review trace"
        format={(v) => Number(v.toFixed(1)) + "s"}
        spans={[
          { id: "run", label: "Paper review", start: 0, duration: 72 },
          {
            id: "0",
            parentId: "run",
            label: "Extract text",
            start: 0,
            duration: 12,
            lane: "Reader",
            parents: [],
          },
          {
            id: "1",
            parentId: "run",
            label: "Find diagrams",
            start: 12,
            duration: 21,
            lane: "Vision",
            parents: ["0"],
          },
          {
            id: "2",
            parentId: "run",
            label: "Group questions",
            start: 12,
            duration: 14,
            lane: "Editor",
            parents: ["0"],
          },
          {
            id: "3",
            parentId: "run",
            label: "Check labels",
            start: 33,
            duration: 13,
            lane: "Reviewer",
            parents: ["1"],
          },
          {
            id: "4",
            parentId: "run",
            label: "Verify answers",
            start: 26,
            duration: 24,
            lane: "Grader",
            parents: ["2"],
          },
          {
            id: "5",
            parentId: "run",
            label: "Apply layout",
            start: 50,
            duration: 16,
            lane: "Editor",
            parents: ["3", "4"],
          },
          {
            id: "6",
            parentId: "run",
            label: "Export",
            start: 66,
            duration: 6,
            lane: "Writer",
            parents: ["5"],
          },
        ]}
      />
    </div>
  );
}
