import { CollaborationStream } from "@ashlar-ui/ui/components/collaboration-stream";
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
      recipient: i % 2 ? "Writer" : "Editor",
    })),
  );
  return (
    <div class="w-full max-w-lg">
      <CollaborationStream
        title="Collaboration Stream"
        events={events()}
        all="All authors"
        reply="Reply"
        onReply={(id, body) =>
          set((rows) => [
            ...rows,
            {
              id: String(rows.length),
              label: "Reply",
              body,
              parent: id,
              owner: "You",
              time: "Now",
              tag: "",
              recipient: "Editor",
            },
          ])
        }
      />
    </div>
  );
}
