import { MemoryGraph } from "@ashlar-ui/ui/components/memory-graph";
export default function Demo() {
  return (
    <div class="w-full min-w-0 max-w-2xl">
      <MemoryGraph
        title="Memory Graph"
        agent={{ id: "primary", label: "Assistant", status: "Online" }}
        items={[
          {
            id: "0",
            label: "Notes",
            status: "Reading",
            detail: "Project brief",
            warning: false,
            active: true,
          },
          {
            id: "1",
            label: "Index",
            status: "Available",
            detail: "12 entries",
            warning: false,
            active: false,
          },
          {
            id: "2",
            label: "Calendar",
            status: "Paused",
            detail: "Waiting for permission",
            warning: true,
            active: false,
          },
          {
            id: "3",
            label: "Files",
            status: "Idle",
            detail: "Read only",
            warning: false,
            active: false,
          },
        ]}
      />
    </div>
  );
}
