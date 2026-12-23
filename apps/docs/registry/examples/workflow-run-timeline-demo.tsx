import { WorkflowRunTimeline } from "@ashlar-ui/ui/components/workflow-run-timeline";
export default function Demo() {
  return (
    <div class="w-full min-w-0 max-w-xl">
      <WorkflowRunTimeline
        title="Workflow Run Timeline"
        format={(n) => n + " ms"}
        spans={[
          {
            id: "0",
            label: "Read",
            start: 0,
            duration: 14,
            detail: "Input",
            lane: "Editor",
            wait: false,
          },
          {
            id: "1",
            label: "Draft",
            start: 14,
            duration: 18,
            detail: "Outline",
            lane: "Writer",
            parents: ["0"],
            wait: false,
          },
          {
            id: "2",
            label: "Review",
            start: 32,
            duration: 31,
            detail: "Check sources",
            lane: "Reviewer",
            parents: ["1"],
            wait: true,
          },
          {
            id: "3",
            label: "Publish",
            start: 63,
            duration: 11,
            detail: "Delivery",
            lane: "Editor",
            parents: ["2"],
            wait: false,
          },
        ]}
      />
    </div>
  );
}
