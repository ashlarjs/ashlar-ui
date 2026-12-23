import { ToolAccessMap } from "@ashlar-ui/ui/components/tool-access-map";
import { createSignal } from "solid-js";
export default function Demo() {
  const [last, set] = createSignal("Ready");
  return (
    <div class="w-full min-w-0 max-w-2xl">
      <ToolAccessMap
        title="Tool Access Map"
        agent={{ id: "primary", label: "Assistant", status: last() }}
        items={[
          {
            id: "0",
            label: "Notes",
            status: "Reading",
            detail: "Project brief",
            warning: false,
            active: true,
            calls: [{ id: "0", label: "Notes" }],
          },
          {
            id: "1",
            label: "Index",
            status: "Available",
            detail: "12 entries",
            warning: false,
            active: false,
            calls: [{ id: "1", label: "Index" }],
          },
          {
            id: "2",
            label: "Calendar",
            status: "Paused",
            detail: "Waiting for permission",
            warning: true,
            active: false,
            calls: [{ id: "2", label: "Calendar" }],
          },
          {
            id: "3",
            label: "Files",
            status: "Idle",
            detail: "Read only",
            warning: false,
            active: false,
            calls: [{ id: "3", label: "Files" }],
          },
        ]}
        replayLabel="Replay"
        replay={(id) => set("Replayed " + id)}
      />
    </div>
  );
}
