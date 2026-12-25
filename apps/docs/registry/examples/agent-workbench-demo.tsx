import { AgentWorkbench } from "@ashlar-ui/ui/components/agent-workbench";
export default function Demo() {
  return (
    <div class="w-full min-w-0 max-w-2xl">
      <AgentWorkbench
        title="Agent Workbench"
        request={{ id: "a", label: "Mei", detail: "Review my lesson" }}
        worker={{ id: "b", label: "Editor", status: "Reading" }}
        tools={[{ id: "t", label: "Search" }]}
        files={[{ id: "c", label: "Lesson.pdf", active: true }]}
      />
    </div>
  );
}
