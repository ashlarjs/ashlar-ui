import { AgentTree } from "@ashlar-ui/ui/components/agent-tree";
export default function Demo() {
  return (
    <div class="w-full min-w-0 max-w-2xl">
      <AgentTree
        title="Agent Tree"
        fold="Collapse branch"
        expand="Expand branch"
        format={(v) => "$" + v.toFixed(2)}
        items={[
          { id: "a", label: "Editor", cost: 0.2, duration: "23 s", status: "Ready" },
          { id: "b", parent: "a", label: "Research", cost: 0.5, duration: "9 s", status: "Done" },
          { id: "c", parent: "a", label: "Review", cost: 0.1, duration: "8 s", status: "Done" },
        ]}
      />
    </div>
  );
}
