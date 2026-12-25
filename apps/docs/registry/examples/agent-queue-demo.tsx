import { AgentQueue } from "@ashlar-ui/ui/components/agent-queue";
import { createSignal } from "solid-js";
export default function Demo() {
  const [rows, set] = createSignal([
    {
      id: "a",
      label: "Check formulae",
      status: "Review",
      progress: 85,
      owner: "Mia",
      priority: 2,
      detail: "Two equations need review.",
      steps: ["Read source", "Compare notation"],
    },
    {
      id: "b",
      label: "Translate",
      status: "Running",
      owner: "Jun",
      priority: 1,
      progress: 40,
      detail: "Drafting the introduction",
      steps: ["Detect language", "Translate"],
    },
    {
      id: "c",
      label: "Export",
      status: "Queued",
      owner: "Lee",
      priority: 0,
      progress: 0,
      steps: ["Prepare pages"],
    },
  ]);
  const data = () =>
    rows().map((v) => ({
      ...v,
      actions: [
        {
          label: "Complete",
          run: () =>
            set((list) =>
              list.map((n) => (n.id === v.id ? { ...n, status: "Done", progress: 100 } : n)),
            ),
          disabled: v.status === "Done",
        },
      ],
    }));
  return (
    <div class="w-full min-w-0 max-w-lg">
      <AgentQueue
        title="Agent Queue"
        jobs={data()}
        depth={[2, 4, 3, 6, 4, 1]}
        depthLabel="Queue depth"
      />
    </div>
  );
}
