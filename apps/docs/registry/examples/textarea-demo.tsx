import { Label } from "@ashlar-ui/ui/components/label"
import { Textarea } from "@ashlar-ui/ui/components/textarea"

export default function TextareaDemo() {
  return (
    <div class="flex w-full max-w-sm flex-col gap-2">
      <Label for="note">Note</Label>
      <Textarea id="note" placeholder="Anything the agent should know?" />
    </div>
  );
}
