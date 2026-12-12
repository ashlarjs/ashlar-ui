import { Input } from "@ashlar-ui/ui/components/input"
import { Label } from "@ashlar-ui/ui/components/label"

export default function InputInvalid() {
  return (
    <div class="flex w-full max-w-xs flex-col gap-2">
      <Label for="input-invalid">Email</Label>
      <Input id="input-invalid" type="email" value="dana@" aria-invalid="true" aria-describedby="input-invalid-error" />
      <p id="input-invalid-error" class="text-xs text-destructive-text">
        Enter a full email address, like dana@example.com.
      </p>
    </div>
  );
}
