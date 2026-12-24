import { CommitTrail } from "@ashlar-ui/ui/components/commit-trail";
import { createSignal } from "solid-js";
export default function Demo() {
  const [events, set] = createSignal(
    ["Draft", "Review", "Revise", "Review"].map((label, i) => ({
      id: String(i),
      label,
      owner: i % 2 ? "Editor" : "Writer",
      time: "09:0" + i,
      body: ["First pass", "Check the second example", "Updated the question", "Ready for release"][
        i
      ],
      tag: i === 3 ? "Done" : "",
      parent: i === 2 ? "1" : "",
      recipient: "",
    })),
  );
  return (
    <div class="w-full max-w-lg">
      <CommitTrail title="Commit Trail" events={events()} all="All authors" />
    </div>
  );
}
