import { AgentCursors } from "@ashlar-ui/ui/components/agent-cursors";
export default function Demo() {
  return (
    <div class="w-full max-w-lg">
      <AgentCursors
        title="Agent Cursors"
        text="Review the lesson and update the examples."
        cursors={[
          { id: "1", name: "Editor", offset: 11, suggestion: "first " },
          { id: "2", name: "Tutor", offset: 33, suggestion: "worked " },
        ]}
      />
    </div>
  );
}
