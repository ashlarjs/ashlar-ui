import { AgentFlameGraph } from "@ashlar-ui/ui/components/agent-flame-graph";
export default function Demo() {
  return (
    <div class="mx-auto w-full min-w-0 max-w-3xl">
      <AgentFlameGraph
        hint="Select a call to zoom in."
        title="Review calls"
        format={(v) => Number(v.toFixed(1)) + "s"}
        reset="Zoom out"
        searchLabel="Find a call"
        metrics={{
          time: "Time",
          tokens: "Tokens",
          cost: "Cost",
          formatCost: (n) => "$" + n.toFixed(3),
        }}
        spans={[
          {
            id: "0",
            label: "Paper review",
            start: 0,
            duration: 72,
            lane: "Run",
            parents: [],
            cost: 0.216,
            tokens: 3096,
          },
          {
            id: "1",
            label: "Read",
            start: 0,
            duration: 24,
            lane: "Agent",
            parents: [],
            cost: 0.07200000000000001,
            tokens: 1032,
          },
          {
            id: "2",
            label: "Inspect",
            start: 24,
            duration: 36,
            lane: "Agent",
            parents: [],
            cost: 0.108,
            tokens: 1548,
          },
          {
            id: "3",
            label: "Export",
            start: 60,
            duration: 12,
            lane: "Agent",
            parents: [],
            cost: 0.036000000000000004,
            tokens: 516,
          },
          {
            id: "4",
            label: "Pages",
            start: 0,
            duration: 16,
            lane: "Task",
            parents: [],
            cost: 0.048,
            tokens: 688,
          },
          {
            id: "5",
            label: "Parse",
            start: 16,
            duration: 8,
            lane: "Task",
            parents: [],
            cost: 0.024,
            tokens: 344,
          },
          {
            id: "6",
            label: "Diagram",
            start: 24,
            duration: 20,
            lane: "Task",
            parents: [],
            cost: 0.06,
            tokens: 860,
          },
          {
            id: "7",
            label: "Answer key",
            start: 44,
            duration: 16,
            lane: "Task",
            parents: [],
            cost: 0.048,
            tokens: 688,
          },
          {
            id: "8",
            label: "Render",
            start: 60,
            duration: 9,
            lane: "Task",
            parents: [],
            cost: 0.027,
            tokens: 387,
          },
          {
            id: "9",
            label: "Save",
            start: 69,
            duration: 3,
            lane: "Task",
            parents: [],
            cost: 0.009000000000000001,
            tokens: 129,
          },
          {
            id: "10",
            label: "OCR",
            start: 0,
            duration: 7,
            lane: "Tool",
            parents: [],
            cost: 0.021,
            tokens: 301,
          },
          {
            id: "11",
            label: "Shapes",
            start: 27,
            duration: 9,
            lane: "Tool",
            parents: [],
            cost: 0.027,
            tokens: 387,
          },
          {
            id: "12",
            label: "Check",
            start: 45,
            duration: 10,
            lane: "Tool",
            parents: [],
            cost: 0.03,
            tokens: 430,
          },
        ]}
      />
    </div>
  );
}
