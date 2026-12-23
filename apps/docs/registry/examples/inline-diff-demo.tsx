import { createSignal } from "solid-js";
import { Button } from "@ashlar-ui/ui/components/button";
import { InlineDiff } from "@ashlar-ui/ui/components/inline-diff";

export default function InlineDiffDemo() {
  const draft = "Send the revised proposal by Friday.";
  const [value, setValue] = createSignal(draft);
  return (
    <div class="grid w-full max-w-md gap-3">
      <InlineDiff
        original="Send the first proposal by Tuesday."
        value={value()}
        onChange={setValue}
        labels={{ restore: "Restore selection", removed: "Removed", added: "Added", tooLong: "Too long" }}
      />
      <Button variant="secondary" class="justify-self-end" onClick={() => setValue(draft)}>Reset</Button>
    </div>
  );
}
