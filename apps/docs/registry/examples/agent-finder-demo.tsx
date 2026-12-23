import { AgentFinder } from "@ashlar-ui/ui/components/agent-finder";
export default function Demo() {
  return (
    <div class="w-full max-w-lg">
      <AgentFinder
        title="Agent Finder"
        home="Run"
        inputLabel="Input"
        outputLabel="Result"
        nodes={[
          { id: "a", name: "Research" },
          { id: "b", name: "Draft", input: "Notes", output: "Outline" },
          { id: "c", parent: "a", name: "Lookup", input: "Question", output: "3 references" },
        ]}
      />
    </div>
  );
}
