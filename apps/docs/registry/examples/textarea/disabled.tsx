import { Label } from "@ashlar-ui/ui/components/label"
import { Textarea } from "@ashlar-ui/ui/components/textarea"

export default function TextareaDisabled() {
  return (
    <div class="flex w-full max-w-sm flex-col gap-2">
      <Label for="textarea-disabled">Agent instructions</Label>
      <Textarea id="textarea-disabled" disabled value="Managed by your workspace admin." />
    </div>
  );
}
