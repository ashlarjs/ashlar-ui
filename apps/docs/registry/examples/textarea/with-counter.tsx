import { createSignal } from "solid-js";
import { Label } from "@ashlar-ui/ui/components/label";
import { Textarea } from "@ashlar-ui/ui/components/textarea";

const MAX = 160;

export default function TextareaWithCounter() {
  const [value, setValue] = createSignal("Running 10 minutes late, start without me.");

  return (
    <div class="flex w-full max-w-sm flex-col gap-2">
      <Label for="textarea-status">Status message</Label>
      <Textarea
        id="textarea-status"
        value={value()}
        maxlength={MAX}
        onInput={(event) => setValue(event.currentTarget.value)}
        aria-describedby="textarea-status-count"
      />
      <p id="textarea-status-count" class="self-end text-xs text-muted-foreground tabular-nums">
        {value().length}/{MAX}
      </p>
    </div>
  );
}
