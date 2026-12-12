import { Input } from "@ashlar-ui/ui/components/input"
import { Label } from "@ashlar-ui/ui/components/label"

export default function InputTypes() {
  return (
    <div class="flex w-full max-w-xs flex-col gap-4">
      <div class="flex flex-col gap-2">
        <Label for="input-password">Password</Label>
        <Input id="input-password" type="password" value="correct-horse" />
      </div>
      <div class="flex flex-col gap-2">
        <Label for="input-number">Guests</Label>
        <Input id="input-number" type="number" min={1} max={8} value={2} />
      </div>
      <div class="flex flex-col gap-2">
        <Label for="input-date">Check-in</Label>
        <Input id="input-date" type="date" value="2026-11-12" />
      </div>
    </div>
  );
}
