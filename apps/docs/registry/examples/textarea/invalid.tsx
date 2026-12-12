import { Label } from "@ashlar-ui/ui/components/label"
import { Textarea } from "@ashlar-ui/ui/components/textarea"

export default function TextareaInvalid() {
  return (
    <div class="flex w-full max-w-sm flex-col gap-2">
      <Label for="textarea-invalid">Reason for refund</Label>
      <Textarea id="textarea-invalid" aria-invalid="true" aria-describedby="textarea-invalid-error" />
      <p id="textarea-invalid-error" class="text-xs text-destructive-text">
        Tell us what went wrong so we can route your request.
      </p>
    </div>
  );
}
