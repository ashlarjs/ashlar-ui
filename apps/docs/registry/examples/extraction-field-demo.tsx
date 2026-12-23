import { createSignal, Show } from "solid-js";
import { ExtractionField } from "@ashlar-ui/ui/components/extraction-field";

export default function ExtractionFieldDemo() {
  const [value, setValue] = createSignal("Find the area of the square.");
  const [show, toggle] = createSignal(false);
  return (
    <div class="grid w-full max-w-md gap-3">
      <ExtractionField
        label="Question"
        source={show() ? "Hide page 3" : "Show page 3"}
        onSource={() => toggle(!show())}
        original="Find the area of the squore."
        value={value()}
        onChange={setValue}
        labels={{ changes: "Compare edits", restore: "Restore selection", undo: "Undo restore", removed: "Removed", added: "Added", tooLong: "Too long" }}
      />
      <Show when={show()}>
        <blockquote class="rounded-lg bg-muted p-4 font-serif">3. Find the area of the square.</blockquote>
      </Show>
    </div>
  );
}
